--!strict
-- Server entry point. Lives in ServerScriptService.UmeSkolaServer.

local ServerScriptService = game:GetService("ServerScriptService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("UmeSkolaShared")
local Config = require(Shared.Config)

print(`[server] {Config.GAME_NAME} booting`)
