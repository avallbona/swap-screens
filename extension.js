// SPDX-License-Identifier: GPL-2.0-or-later
import Gio from 'gi://Gio';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';

const IFACE = `
<node>
  <interface name="org.gnome.Shell.Extensions.SwapScreens">
    <method name="Swap">
      <arg type="u" direction="out" name="moved"/>
    </method>
  </interface>
</node>`;

function isMaximized(w) {
    if (typeof w.is_maximized === 'function')
        return w.is_maximized();
    if (typeof w.get_maximized === 'function')
        return w.get_maximized() !== 0;
    return false;
}

export default class SwapScreensExtension extends Extension {
    enable() {
        this._dbus = Gio.DBusExportedObject.wrapJSObject(IFACE, this);
        this._dbus.export(Gio.DBus.session, '/org/gnome/Shell/Extensions/SwapScreens');

        // Mutter follows changes to the setting, so a new shortcut applies at once.
        this._settings = this.getSettings();
        Main.wm.addKeybinding('swap-shortcut', this._settings,
            Meta.KeyBindingFlags.IGNORE_AUTOREPEAT,
            Shell.ActionMode.NORMAL,
            () => this.Swap());
    }

    disable() {
        Main.wm.removeKeybinding('swap-shortcut');
        this._settings = null;
        this._dbus?.unexport();
        this._dbus = null;
    }

    Swap() {
        const display = global.display;
        const n = display.get_n_monitors();
        if (n < 2)
            return 0;

        const ws = global.workspace_manager.get_active_workspace();
        const focused = display.get_focus_window();

        // Snapshot first so moving a window doesn't make it get processed twice.
        const windows = display.list_all_windows().filter(w =>
            w.get_window_type() === Meta.WindowType.NORMAL &&
            !w.is_skip_taskbar() &&
            w.located_on_workspace(ws));
        const plan = windows.map(w => [w, w.get_monitor()]);

        let moved = 0;
        for (const [w, src] of plan) {
            if (src < 0)
                continue;
            const dst = (src + 1) % n;

            if (isMaximized(w) || w.is_fullscreen()) {
                w.move_to_monitor(dst);
            } else {
                // Keep position and size relative to the work area so the layout
                // scales between monitors of different resolutions.
                const s = w.get_work_area_for_monitor(src);
                const d = w.get_work_area_for_monitor(dst);
                const r = w.get_frame_rect();
                const x = d.x + Math.round((r.x - s.x) * d.width / s.width);
                const y = d.y + Math.round((r.y - s.y) * d.height / s.height);
                const width = Math.round(r.width * d.width / s.width);
                const height = Math.round(r.height * d.height / s.height);
                w.move_to_monitor(dst);
                w.move_resize_frame(true, x, y, width, height);
            }
            moved++;
        }

        focused?.activate(global.get_current_time());
        return moved;
    }
}
