# umime-skola (Roblox)

Rojo project that syncs source files into Roblox Studio.

Rojo owns every folder it maps, and it removes anything else inside them. The mapped folders use `UmeSkola*` names so they never overlap with an existing game's `Shared`, `Server` or `Client` folders.

## Layout

| Folder | Maps to |
| --- | --- |
| `src/server` | `ServerScriptService.UmeSkolaServer` |
| `src/shared` | `ReplicatedStorage.UmeSkolaShared` |
| `src/client` | `StarterPlayer.StarterPlayerScripts.UmeSkolaClient` |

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
