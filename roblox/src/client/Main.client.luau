--!strict
-- Client entry point. Lives in StarterPlayer.StarterPlayerScripts.UmeSkolaClient.

local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("UmeSkolaShared")
local Config = require(Shared.Config)

print(`[client] {Config.GAME_NAME} ready`)
