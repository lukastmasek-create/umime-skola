--!strict
-- Server entry point. Lives in ServerScriptService.Server.

local ServerScriptService = game:GetService("ServerScriptService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared.Config)

print(`[server] {Config.GAME_NAME} booting`)
