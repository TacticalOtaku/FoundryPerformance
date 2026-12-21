use crate::windows::{self, WindowCoordinator};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{AppHandle, Manager, Wry};

const TRAY_ID: &str = "main";

fn labels(lang: &str) -> (&'static str, &'static str, &'static str) {
    if lang == "ru" {
        ("Показать / скрыть HUD", "Вернуться в лаунчер", "Выход")
    } else {
        ("Toggle HUD", "Back to launcher", "Quit")
    }
}

fn build_menu(app: &AppHandle, lang: &str) -> tauri::Result<Menu<Wry>> {
    let (hud, launcher, quit) = labels(lang);
    Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "hud", hud, true, None::<&str>)?,
            &MenuItem::with_id(app, "launcher", launcher, true, None::<&str>)?,
            &MenuItem::with_id(app, "quit", quit, true, None::<&str>)?,
        ],
    )
}

pub fn create(app: &AppHandle, lang: &str) -> tauri::Result<()> {
    let menu = build_menu(app, lang)?;
    let mut builder = TrayIconBuilder::with_id(TRAY_ID).tooltip("Foundry Performance").menu(&menu).show_menu_on_left_click(true);
    if let Some(icon) = app.default_window_icon() {
        builder = builder.icon(icon.clone());
    }
    builder
        .on_menu_event(|app, event| match event.id.as_ref() {
            "hud" => {
                // HUD exists only in windows where a world finished loading
                for (_, w) in app.webview_windows().into_iter().filter(|(l, _)| windows::is_game(l)) {
                    let _ = w.eval("window.__FP__ && window.__FP__.toggleHud()");
                }
            }
            "launcher" => {
                if let Some(coord) = app.try_state::<WindowCoordinator>() {
                    coord.return_to_launcher(&windows::tauri_host(app));
                }
            }
            "quit" => app.exit(0),
            _ => {}
        })
        .build(app)?;
    Ok(())
}

/// Rebuilds the tray menu in place when the user changes interface language in Tuning.
pub fn set_lang(app: &AppHandle, lang: &str) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        if let Ok(menu) = build_menu(app, lang) {
            let _ = tray.set_menu(Some(menu));
        }
    }
}
