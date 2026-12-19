<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="logo/swap-screens-logo-dark-256.png">
    <img src="logo/swap-screens-logo-256.png" alt="Swap Screens logo: two monitors with arrows between them" width="160">
  </picture>
</p>

<h1 align="center">Swap Screens</h1>

<p align="center">Swap the windows between your monitors with one shortcut.</p>

A GNOME Shell extension that swaps the windows between your monitors, e.g. everything on
the laptop screen moves to the external monitor and vice versa. Works on Wayland.

- Maximized and fullscreen windows stay maximized/fullscreen on the other monitor.
- Other windows keep their position and size relative to the monitor's work area, so the
  layout scales between monitors of different resolutions.
- With more than two monitors, windows rotate to the next monitor.
- Only windows on the current workspace are moved. The focused window keeps focus.

Tested on GNOME Shell 50.

## Manual install

To install the extension from source:

```sh
git clone https://github.com/avallbona/swap-screens.git
cd swap-screens
gnome-extensions pack --force .
gnome-extensions install --force swap-screens@avallbona.github.io.shell-extension.zip
```

Log out and back in, then enable it:

```sh
gnome-extensions enable swap-screens@avallbona.github.io
```

Don't symlink the repo into the extensions folder: uninstalling the extension can then
delete the repo's files.

## Usage

Press **Ctrl+Alt+A**. To change or disable the shortcut, open the extension's settings
in the Extensions app, or run:

```sh
gnome-extensions prefs swap-screens@avallbona.github.io
```

### From scripts

The extension also exposes a D-Bus method, which the optional `bin/swap-screens` helper
calls:

```sh
gdbus call --session --dest org.gnome.Shell \
  --object-path /org/gnome/Shell/Extensions/SwapScreens \
  --method org.gnome.Shell.Extensions.SwapScreens.Swap
```

## License

MIT
