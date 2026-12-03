--!strict
-- Client entry point. Lives in StarterPlayer.StarterPlayerScripts.Client.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared.Config)

print(`[client] {Config.GAME_NAME} ready`)
