# Swap Screens

A GNOME Shell extension that swaps the windows between your monitors, e.g. everything on
the laptop screen moves to the external monitor and vice versa. Works on Wayland.

- Maximized and fullscreen windows stay maximized/fullscreen on the other monitor.
- Other windows keep their position and size relative to the monitor's work area, so the
  layout scales between monitors of different resolutions.
- With more than two monitors, windows rotate to the next monitor.
- Only windows on the current workspace are moved. The focused window keeps focus.

Tested on GNOME Shell 50.

## Install

```sh
git clone https://github.com/avallbona/swap-screens.git
ln -s "$PWD/swap-screens" ~/.local/share/gnome-shell/extensions/swap-screens@avallbona
gnome-extensions enable swap-screens@avallbona   # on Wayland: log out and back in first
```

## Usage

The extension exposes a D-Bus method. The `bin/swap-screens` helper calls it:

```sh
cp bin/swap-screens ~/.local/bin/
swap-screens
```

or directly:

```sh
gdbus call --session --dest org.gnome.Shell \
  --object-path /org/gnome/Shell/Extensions/SwapScreens \
  --method org.gnome.Shell.Extensions.SwapScreens.Swap
```

### Keyboard shortcut

Bind it in *Settings → Keyboard → Custom Shortcuts* with the command
`~/.local/bin/swap-screens`, or from the terminal (this replaces your existing custom
shortcuts list, so append to it if you have any):

```sh
p=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/swap-screens/
gsettings set org.gnome.settings-daemon.plugins.media-keys custom-keybindings "['$p']"
s="org.gnome.settings-daemon.plugins.media-keys.custom-keybinding:$p"
gsettings set "$s" name 'Swap screens'
gsettings set "$s" command "$HOME/.local/bin/swap-screens"
gsettings set "$s" binding '<Control><Alt>a'
```

## License

GPL-2.0-or-later
