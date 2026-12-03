# umime-skola (Roblox)

Rojo project that syncs source files into Roblox Studio.

## Layout

| Folder | Maps to |
| --- | --- |
| `src/server` | `ServerScriptService.Server` |
| `src/shared` | `ReplicatedStorage.Shared` |
| `src/client` | `StarterPlayer.StarterPlayerScripts.Client` |

## Setup

Install the pinned Rojo version (needs [Aftman](https://github.com/LPGhatguy/aftman)):

```bash
cd roblox
aftman install
```

Install the Rojo plugin in Roblox Studio, then start the sync server:

```bash
cd roblox
rojo serve default.project.json
```

In Studio, open the place and click **Connect** in the Rojo plugin.

## Build a place file

```bash
cd roblox
rojo build default.project.json -o umime-skola.rbxlx
```
