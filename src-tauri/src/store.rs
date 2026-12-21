use crate::model::*;
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use std::collections::BTreeMap;
use std::fs;
use std::io::{self, Write};
use std::path::{Path, PathBuf};
use std::sync::Mutex;

#[derive(Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase", default)]
struct ServersFile {
    schema: u32,
    servers: Vec<Server>,
}

#[derive(Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase", default)]
struct StatsFile {
    schema: u32,
    servers: BTreeMap<String, ServerStats>,
}

pub struct Store {
    dir: PathBuf,
    write_lock: Mutex<()>,
}

/// Запись через временный файл: ни сбой посреди записи, ни отключение питания
/// (без `sync_all` NTFS может переименовать ещё пустой файл) не оставят файл пустым.
pub fn write_atomic(path: &Path, bytes: &[u8]) -> io::Result<()> {
    if let Some(dir) = path.parent() {
        fs::create_dir_all(dir)?;
    }
    let mut tmp = path.as_os_str().to_owned();
    tmp.push(".tmp");
    let tmp = PathBuf::from(tmp);
    let mut f = fs::File::create(&tmp)?;
    f.write_all(bytes)?;
    f.sync_all()?;
    drop(f);
    fs::rename(&tmp, path)
}

pub fn engine_dir() -> PathBuf {
    let base = std::env::var_os("LOCALAPPDATA").map(PathBuf::from).unwrap_or_else(std::env::temp_dir);
    base.join("FoundryPerformance").join("engine")
}

impl Store {
    pub fn new(dir: PathBuf) -> Store {
        Store { dir, write_lock: Mutex::new(()) }
    }

    pub fn default_dir() -> PathBuf {
        let base = std::env::var_os("APPDATA").map(PathBuf::from).unwrap_or_else(std::env::temp_dir);
        base.join("FoundryPerformance")
    }

    /// `Ok(None)` — файла нет; `Err(notice)` — файл повреждён (переименован в .bak).
    fn read<T: DeserializeOwned>(&self, name: &str) -> Result<Option<T>, Notice> {
        let path = self.dir.join(name);
        let text = match fs::read_to_string(&path) {
            Ok(t) => t,
            Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(None),
            Err(_) => {
                // Не UTF-8 или занят: убираем в .bak, иначе первое сохранение затрёт его пустым
                let _ = fs::rename(&path, self.dir.join(format!("{name}.bak")));
                return Err(Notice::new("notice.storeCorrupted").with("file", name));
            }
        };
        match serde_json::from_str(&text) {
            Ok(v) => Ok(Some(v)),
            Err(_) => {
                let _ = fs::rename(&path, self.dir.join(format!("{name}.bak")));
                Err(Notice::new("notice.storeCorrupted").with("file", name))
            }
        }
    }

    fn write<T: Serialize>(&self, name: &str, value: &T) -> io::Result<()> {
        let json = serde_json::to_string_pretty(value).map_err(io::Error::other)?;
        // Serialize temp-file writes so background async persistence never races on `.tmp`
        let _guard = self.write_lock.lock().expect("store write lock poisoned");
        write_atomic(&self.dir.join(name), json.as_bytes())
    }

    pub fn load_settings(&self) -> (Settings, Option<Notice>) {
        match self.read::<Settings>("settings.json") {
            Ok(Some(mut s)) => {
                s.schema = SCHEMA;
                (s, None)
            }
            Ok(None) => (Settings::default(), None),
            Err(n) => (Settings::default(), Some(n)),
        }
    }

    pub fn save_settings(&self, s: &Settings) -> io::Result<()> {
        self.write("settings.json", s)
    }

    pub fn load_servers(&self) -> (Vec<Server>, Option<Notice>) {
        match self.read::<ServersFile>("servers.json") {
            Ok(Some(f)) => (f.servers, None),
            Ok(None) => (Vec::new(), None),
            Err(n) => (Vec::new(), Some(n)),
        }
    }

    pub fn save_servers(&self, servers: &[Server]) -> io::Result<()> {
        self.write("servers.json", &ServersFile { schema: SCHEMA, servers: servers.to_vec() })
    }

    pub fn load_stats(&self) -> (BTreeMap<String, ServerStats>, Option<Notice>) {
        match self.read::<StatsFile>("stats.json") {
            Ok(Some(f)) => (f.servers, None),
            Ok(None) => (BTreeMap::new(), None),
            Err(n) => (BTreeMap::new(), Some(n)),
        }
    }

    pub fn save_stats(&self, stats: &BTreeMap<String, ServerStats>) -> io::Result<()> {
        self.write("stats.json", &StatsFile { schema: SCHEMA, servers: stats.clone() })
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tmp() -> (tempfile::TempDir, Store) {
        let d = tempfile::tempdir().unwrap();
        let s = Store::new(d.path().to_path_buf());
        (d, s)
    }

    #[test]
    fn missing_settings_start_on_balance() {
        let (_d, s) = tmp();
        let (settings, notice) = s.load_settings();
        assert_eq!(settings.profile, ProfileId::Balance);
        assert!(notice.is_none());
    }

    #[test]
    fn settings_roundtrip() {
        let (_d, s) = tmp();
        let st = Settings {
            profile: ProfileId::Quality,
            engine: EngineSettings { extra_args: "--foo".into(), ..EngineSettings::default() },
            ..Settings::default()
        };
        s.save_settings(&st).unwrap();
        assert_eq!(s.load_settings().0, st);
    }

    #[test]
    fn corrupted_file_is_backed_up_and_reported() {
        let (d, s) = tmp();
        fs::write(d.path().join("servers.json"), "{not json").unwrap();
        let (servers, notice) = s.load_servers();
        assert!(servers.is_empty());
        let n = notice.unwrap();
        assert_eq!(n.key, "notice.storeCorrupted");
        assert_eq!(n.params["file"], "servers.json");
        assert!(d.path().join("servers.json.bak").exists());
    }

    #[test]
    fn unreadable_file_is_backed_up_before_it_can_be_overwritten() {
        let (d, s) = tmp();
        // «Проклятие» в cp1251 — так сохраняет Блокнот в ANSI
        fs::write(d.path().join("servers.json"), b"{\"n\":\"\xcf\xf0\xee\xea\xeb\xff\xf2\xe8\xe5\"}").unwrap();
        let (servers, notice) = s.load_servers();
        assert!(servers.is_empty());
        assert!(notice.is_some());
        assert!(d.path().join("servers.json.bak").exists());
    }

    #[test]
    fn stats_from_older_versions_still_load() {
        let (d, s) = tmp();
        fs::write(
            d.path().join("stats.json"),
            r#"{"schema":1,"servers":{"a":{"lastSession":{"avg":50.0,"low1":30.0,"profile":"balance","at":7},"lastBench":null,"history":[41.0,50.0]}}}"#,
        )
        .unwrap();
        let (stats, notice) = s.load_stats();
        assert!(notice.is_none());
        assert_eq!(stats["a"].last_session.unwrap().at, 7);
    }

    #[test]
    fn settings_with_the_removed_prime_lever_still_load() {
        let (d, s) = tmp();
        fs::write(d.path().join("settings.json"), r#"{"profile":"potato","overrides":{"prime":"soft","maxFps":30}}"#).unwrap();
        let (settings, notice) = s.load_settings();
        assert!(notice.is_none());
        assert_eq!((settings.profile, settings.overrides.max_fps), (ProfileId::Potato, Some(30)));
    }

    #[test]
    fn servers_and_stats_roundtrip() {
        let (_d, s) = tmp();
        let srv = vec![Server { id: "a".into(), name: "A".into(), url: "https://a".into(), profile: None, overrides: Overrides::default(), game_url: None }];
        s.save_servers(&srv).unwrap();
        assert_eq!(s.load_servers().0, srv);

        let mut stats = BTreeMap::new();
        stats.insert("a".to_string(), ServerStats::default());
        s.save_stats(&stats).unwrap();
        assert_eq!(s.load_stats().0, stats);
    }

    #[test]
    fn save_creates_directory() {
        let d = tempfile::tempdir().unwrap();
        let s = Store::new(d.path().join("nested"));
        s.save_settings(&Settings::default()).unwrap();
        assert!(d.path().join("nested/settings.json").exists());
    }
}
