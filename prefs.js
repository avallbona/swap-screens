// SPDX-License-Identifier: GPL-2.0-or-later
import Adw from 'gi://Adw';
import Gdk from 'gi://Gdk';
import Gtk from 'gi://Gtk';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const KEY = 'swap-shortcut';

function isUsable(keyval, mods) {
    if (!Gtk.accelerator_valid(keyval, mods))
        return false;
    // A bare letter (or Shift+letter) would make that key unusable for typing.
    const strong = Gdk.ModifierType.CONTROL_MASK | Gdk.ModifierType.ALT_MASK |
        Gdk.ModifierType.SUPER_MASK;
    return (mods & strong) !== 0 || (keyval >= Gdk.KEY_F1 && keyval <= Gdk.KEY_F35);
}

export default class SwapScreensPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        const page = new Adw.PreferencesPage();
        const group = new Adw.PreferencesGroup({title: 'Keyboard shortcut'});
        const row = new Adw.ActionRow({title: 'Swap screens'});
        const button = new Gtk.Button({valign: Gtk.Align.CENTER});
        const reset = new Gtk.Button({
            icon_name: 'edit-undo-symbolic',
            tooltip_text: 'Reset to default',
            valign: Gtk.Align.CENTER,
            css_classes: ['flat'],
        });
        row.add_suffix(button);
        row.add_suffix(reset);
        group.add(row);
        page.add(group);
        window.add(page);

        let capturing = false;
        const refresh = () => {
            const [accel] = settings.get_strv(KEY);
            const [ok, keyval, mods] = accel ? Gtk.accelerator_parse(accel) : [false];
            button.label = ok ? Gtk.accelerator_get_label(keyval, mods) : 'Disabled';
            row.subtitle = 'Click the shortcut to change it';
        };
        const stop = () => {
            if (!capturing)
                return;
            capturing = false;
            window.get_surface()?.restore_system_shortcuts();
            refresh();
        };

        button.connect('clicked', () => {
            if (capturing) {
                stop();
                return;
            }
            capturing = true;
            button.label = 'Press keys…';
            row.subtitle = 'Esc to cancel, Backspace to disable';
            // Let combinations already used by the desktop reach this window.
            window.get_surface()?.inhibit_system_shortcuts(null);
        });
        reset.connect('clicked', () => {
            stop();
            settings.reset(KEY);
        });

        const keys = new Gtk.EventControllerKey({
            propagation_phase: Gtk.PropagationPhase.CAPTURE,
        });
        keys.connect('key-pressed', (controller, pressed, keycode, state) => {
            if (!capturing)
                return Gdk.EVENT_PROPAGATE;
            const mods = state & Gtk.accelerator_get_default_mod_mask();
            if (mods === 0 && pressed === Gdk.KEY_Escape) {
                stop();
                return Gdk.EVENT_STOP;
            }
            if (mods === 0 && pressed === Gdk.KEY_BackSpace) {
                settings.set_strv(KEY, []);
                stop();
                return Gdk.EVENT_STOP;
            }
            // Use the unshifted key, so Shift+1 is stored as <Shift>1, not <Shift>exclam.
            const [ok, base] = window.get_display().translate_key(
                keycode, 0, controller.get_group());
            const keyval = ok ? base : Gdk.keyval_to_lower(pressed);
            if (isUsable(keyval, mods)) {
                settings.set_strv(KEY, [Gtk.accelerator_name(keyval, mods)]);
                stop();
            }
            return Gdk.EVENT_STOP;
        });
        window.add_controller(keys);
        window.connect('notify::is-active', () => {
            if (!window.is_active)
                stop();
        });

        const changedId = settings.connect(`changed::${KEY}`, refresh);
        window.connect('close-request', () => {
            settings.disconnect(changedId);
            return false;
        });
        refresh();
    }
}
