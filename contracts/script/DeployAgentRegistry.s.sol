// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Script, console} from "forge-std/Script.sol";
import {AgentRegistry}   from "../src/AgentRegistry.sol";

/**
 * Deploys AgentRegistry and registers Calliope + Selene as ERC-8004 agents.
 *
 * Usage (Hedera testnet):
 *   forge script script/DeployAgentRegistry.s.sol \
 *     --rpc-url hedera_testnet \
 *     --broadcast \
 *     --private-key $DEPLOYER_PK
 */
contract DeployAgentRegistry is Script {

    // L+R system addresses (Hedera testnet)
    address constant OWNER          = 0xD32432814ECF32035087929D4653315A20c3ba98;
    address constant GUARDIAN_GUARD = 0xf2900aE20E931C68d17841860d80FCA249b86a88;
    string  constant HCS_TOPIC      = "0.0.11741379";
    string  constant SAUCER_ROUTER  = "0x0000000000000000000000000000000000004b40";
    string  constant BONZO_POOL     = "0xf67DBe9bD1B331cA379c44b5562EAa1CE831EbC2";

    function run() external {
        vm.startBroadcast();

        // 1. Deploy registry
        AgentRegistry registry = new AgentRegistry();
        console.log("AgentRegistry deployed:", address(registry));

        // 2. Register Calliope (agent #1)
        string memory calliopeURI = string.concat(
            'data:application/json,{'
            '"name":"Calliope",'
            '"type":"defi-guardian-strategist",'
            '"description":"Left ear. Monitors Bonzo Finance health factor and proposes rescue actions. Runs on Groq fast inference.",'
            '"version":"1.0.0",'
            '"owner":"', _addr(OWNER), '",'
            '"services":['
              '{"name":"HCS","endpoint":"', HCS_TOPIC, '"},'
              '{"name":"GuardianGuard","endpoint":"', _addr(GUARDIAN_GUARD), '"},'
              '{"name":"ENS","endpoint":"calliope.lpr.eth"},'
              '{"name":"chain","endpoint":"hedera-testnet-296"}'
            '],'
            '"trust":{'
              '"guardianGuard":"', _addr(GUARDIAN_GUARD), '",'
              '"role":"proposer",'
              '"model":"groq/openai-gpt-oss-120b"'
            '}'
          '}'
        );

        uint256 calliopeId = registry.register(OWNER, calliopeURI);
        console.log("Calliope registered as agent #", calliopeId);

        // 3. Register Selene (agent #2)
        string memory seleneURI = string.concat(
            'data:application/json,{'
            '"name":"Selene",'
            '"type":"defi-guardian-guardian",'
            '"description":"Right ear. Reviews Calliope proposals and applies veto power via EIP-712 signatures. Runs on Claude Sonnet via OpenRouter.",'
            '"version":"1.0.0",'
            '"owner":"', _addr(OWNER), '",'
            '"services":['
              '{"name":"HCS","endpoint":"', HCS_TOPIC, '"},'
              '{"name":"GuardianGuard","endpoint":"', _addr(GUARDIAN_GUARD), '"},'
              '{"name":"ENS","endpoint":"selene.lpr.eth"},'
              '{"name":"chain","endpoint":"hedera-testnet-296"}'
            '],'
            '"trust":{'
              '"guardianGuard":"', _addr(GUARDIAN_GUARD), '",'
              '"role":"guardian-veto",'
              '"model":"anthropic/claude-sonnet-4-5",'
              '"provider":"openrouter"'
            '}'
          '}'
        );

        uint256 seleneId = registry.register(OWNER, seleneURI);
        console.log("Selene registered as agent #", seleneId);

        console.log("Total agents:", registry.totalAgents());
        console.log("Registry:", address(registry));

        vm.stopBroadcast();
    }

    function _addr(address a) internal pure returns (string memory) {
        bytes memory b = abi.encodePacked(a);
        bytes memory hex_ = new bytes(42);
        hex_[0] = "0"; hex_[1] = "x";
        for (uint i = 0; i < 20; i++) {
            uint8 hi = uint8(b[i]) >> 4;
            uint8 lo = uint8(b[i]) & 0x0f;
            hex_[2 + i*2]     = hi < 10 ? bytes1(hi + 48) : bytes1(hi + 87);
            hex_[2 + i*2 + 1] = lo < 10 ? bytes1(lo + 48) : bytes1(lo + 87);
        }
        return string(hex_);
    }
}
