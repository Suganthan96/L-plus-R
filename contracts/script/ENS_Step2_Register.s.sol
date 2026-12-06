// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";

// ── Sepolia ENS addresses (ENSv1 legacy) ──────────────────────────────────────
address constant REGISTRY   = 0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e;
address constant BASE_REG   = 0x57f1887a8BF19b14fC0dF6Fd9B2acc9Af147eA85;
address constant CTRL       = 0xfb3cE5D01e0f33f41DbB39035dB9745962F1f968;
address constant NAMEWRAPPER = 0x0635513f179D50A207757E05759CbD106d7dFcE8;
address constant RESOLVER   = 0xE99638b40E4Fff0129D56f03b55b6bbC4BBE49b5;

// ERC-8004 AgentRegistry on Hedera testnet (chain 296)
address constant AGENT_REGISTRY = 0xc98c0DEd35a8606d0536282643238Fd3a6871B48;
uint256 constant REGISTRY_CHAIN = 296;

// ── Interfaces ────────────────────────────────────────────────────────────────

interface IETHRegistrarController {
    function rentPrice(string memory name, uint256 duration)
        external view returns (uint256 base, uint256 premium);

    function register(
        string memory   name,
        address         owner,
        uint256         duration,
        bytes32         secret,
        address         resolver,
        bytes[] memory  data,
        bool            reverseRecord,
        uint16          ownerControlledFuses
    ) external payable;
}

interface INameWrapper {
    function setSubnodeOwner(
        bytes32 parentNode,
        string  calldata label,
        address owner,
        uint32  fuses,
        uint64  expiry
    ) external returns (bytes32);

    function setResolver(bytes32 node, address resolver) external;
    function isWrapped(bytes32 parentNode, bytes32 labelhash) external view returns (bool);
}

interface IPublicResolver {
    function setText(bytes32 node, string calldata key, string calldata value) external;
    function setAddr(bytes32 node, address addr) external;
}

interface IENSRegistry {
    function setResolver(bytes32 node, address resolver) external;
    function resolver(bytes32 node) external view returns (address);
}

/**
 * ENS Step 2 — Register lpr.eth + subnames + ENSIP-25/26/28/31 records on Sepolia
 *
 * Usage (run >= 65s after Step 1):
 *   forge script contracts/script/ENS_Step2_Register.s.sol \
 *     --rpc-url https://ethereum-sepolia-rpc.publicnode.com \
 *     --broadcast \
 *     --private-key $CALLIOPE_PK \
 *     -vvv
 */
contract ENS_Step2_Register is Script {
    bytes32 constant SECRET = 0x4c2b522d6c70722e6574682d6861636b6174686f6e2d323032362d454e532121;

    // ── namehash ──────────────────────────────────────────────────────────────

    function namehash(string[] memory labels) internal pure returns (bytes32 node) {
        node = bytes32(0);
        for (int256 i = int256(labels.length) - 1; i >= 0; i--) {
            node = keccak256(abi.encodePacked(node, keccak256(bytes(labels[uint256(i)]))));
        }
    }

    // ── ERC-7930 interoperable address encoder (ENSIP-25/31) ──────────────────

    function encodeErc7930(uint256 chainId, address addr) internal pure returns (string memory) {
        // version(2) | chainType(2) | chainRefLen(1) | chainRef | addrLen(1) | addr
        // For chainId 296 (0x0128): chainRefLen=2, chainRef=0x0128
        bytes memory chainRef = abi.encodePacked(uint16(chainId)); // 2 bytes for chainId ≤ 65535
        bytes memory enc = abi.encodePacked(
            bytes2(0x0001),          // version
            bytes2(0x0000),          // chainType: EIP-155
            uint8(chainRef.length),  // chainRefLen
            chainRef,                // chainRef
            uint8(20),               // addrLen
            addr                     // address
        );
        return toHexString(enc);
    }

    function toHexString(bytes memory data) internal pure returns (string memory) {
        bytes memory hexChars = "0123456789abcdef";
        bytes memory result = new bytes(2 + data.length * 2);
        result[0] = "0";
        result[1] = "x";
        for (uint256 i = 0; i < data.length; i++) {
            result[2 + i * 2]     = hexChars[uint8(data[i]) >> 4];
            result[2 + i * 2 + 1] = hexChars[uint8(data[i]) & 0x0f];
        }
        return string(result);
    }

    function run() external {
        address owner = vm.envAddress("OWNER_ADDRESS");
        uint256 pk    = vm.envUint("CALLIOPE_PK");

        // ── compute nodes ─────────────────────────────────────────────────────
        string[] memory lpr_labels = new string[](2);
        lpr_labels[0] = "lpr"; lpr_labels[1] = "eth";
        bytes32 lprNode = namehash(lpr_labels);

        string[] memory cal_labels = new string[](3);
        cal_labels[0] = "calliope"; cal_labels[1] = "lpr"; cal_labels[2] = "eth";
        bytes32 calliopeNode = namehash(cal_labels);

        string[] memory sel_labels = new string[](3);
        sel_labels[0] = "selene"; sel_labels[1] = "lpr"; sel_labels[2] = "eth";
        bytes32 seleneNode = namehash(sel_labels);

        // ── compute ENS record values ─────────────────────────────────────────
        string memory registryEncoded = encodeErc7930(REGISTRY_CHAIN, AGENT_REGISTRY);
        string memory calliope25Key   = string(abi.encodePacked("agent-registration[", registryEncoded, "][1]"));
        string memory selene25Key     = string(abi.encodePacked("agent-registration[", registryEncoded, "][2]"));

        // ── get price ─────────────────────────────────────────────────────────
        (uint256 base, uint256 premium) = IETHRegistrarController(CTRL).rentPrice("lpr", 28 days);
        uint256 price = base + premium;
        uint256 budget = price + 0.01 ether; // 10% buffer

        console.log("lprNode:      %s", vm.toString(lprNode));
        console.log("calliopeNode: %s", vm.toString(calliopeNode));
        console.log("seleneNode:   %s", vm.toString(seleneNode));
        console.log("rent price:   %s wei", price);
        console.log("ENSIP-25 key (Calliope): %s", calliope25Key);

        vm.startBroadcast(pk);

        // ── 1. Register lpr.eth ───────────────────────────────────────────────
        IETHRegistrarController(CTRL).register{value: budget}(
            "lpr",
            owner,
            28 days,
            SECRET,
            RESOLVER,
            new bytes[](0),
            false,
            0
        );
        console.log("lpr.eth registered");

        // ── 2. Set resolver on lpr.eth node ───────────────────────────────────
        IENSRegistry(REGISTRY).setResolver(lprNode, RESOLVER);

        // ── 3. Create calliope.lpr.eth subname ───────────────────────────────
        uint64 subExpiry = uint64(block.timestamp + 28 days);
        INameWrapper(NAMEWRAPPER).setSubnodeOwner(
            lprNode,
            "calliope",
            owner,
            0,          // no fuses
            subExpiry
        );
        IENSRegistry(REGISTRY).setResolver(calliopeNode, RESOLVER);
        console.log("calliope.lpr.eth subname created");

        // ── 4. Create selene.lpr.eth subname ─────────────────────────────────
        INameWrapper(NAMEWRAPPER).setSubnodeOwner(
            lprNode,
            "selene",
            owner,
            0,
            subExpiry
        );
        IENSRegistry(REGISTRY).setResolver(seleneNode, RESOLVER);
        console.log("selene.lpr.eth subname created");

        // ── 5. ENSIP-25: agent registration attestations ──────────────────────
        IPublicResolver(RESOLVER).setText(calliopeNode, calliope25Key, "1");
        IPublicResolver(RESOLVER).setText(seleneNode,   selene25Key,   "1");
        console.log("ENSIP-25 registration records set");

        // ── 6. ENSIP-26: agent-context + endpoints ────────────────────────────
        IPublicResolver(RESOLVER).setText(calliopeNode, "agent-context",
            '{"name":"Calliope","role":"defi-guardian-strategist","system":"L+R","erc8004-registry":"0xc98c0DEd35a8606d0536282643238Fd3a6871B48","erc8004-chain":296,"erc8004-agent-id":1}');
        IPublicResolver(RESOLVER).setText(calliopeNode, "agent-endpoint[mcp]",  "https://lpr.demo/calliope/mcp");
        IPublicResolver(RESOLVER).setText(calliopeNode, "agent-endpoint[a2a]",  "https://lpr.demo/calliope/a2a");
        IPublicResolver(RESOLVER).setText(calliopeNode, "agent-endpoint[web]",  "https://lpr.vercel.app");

        IPublicResolver(RESOLVER).setText(seleneNode, "agent-context",
            '{"name":"Selene","role":"defi-guardian-veto","system":"L+R","erc8004-registry":"0xc98c0DEd35a8606d0536282643238Fd3a6871B48","erc8004-chain":296,"erc8004-agent-id":2}');
        IPublicResolver(RESOLVER).setText(seleneNode, "agent-endpoint[mcp]",  "https://lpr.demo/selene/mcp");
        IPublicResolver(RESOLVER).setText(seleneNode, "agent-endpoint[a2a]",  "https://lpr.demo/selene/a2a");
        IPublicResolver(RESOLVER).setText(seleneNode, "agent-endpoint[web]",  "https://lpr.vercel.app");
        console.log("ENSIP-26 context + endpoint records set");

        // ── 7. ENSIP-28 account key hint (record key set, proof signed off-chain) ──
        // The actual proof (EIP-712 Consent signature) must be set off-chain
        // since it requires the account's signature. We set the account list key.
        // accounts[296] value = abi.encode(owner address)
        bytes memory accountsValue = abi.encode(owner);
        IPublicResolver(RESOLVER).setText(calliopeNode,
            string(abi.encodePacked("accounts[", vm.toString(REGISTRY_CHAIN), "]")),
            vm.toString(owner));
        IPublicResolver(RESOLVER).setText(seleneNode,
            string(abi.encodePacked("accounts[", vm.toString(REGISTRY_CHAIN), "]")),
            vm.toString(owner));
        console.log("ENSIP-28 account list set");

        // ── 8. ENSIP-31: payment preferences ─────────────────────────────────
        // USDC on Hedera testnet (chain 296): 0x0000000000000000000000000000000000001549
        // Native HBAR on Hedera testnet
        // Encoded as ERC-7930 concatenation
        // USDC: 0x0001|0000|02|0128|14|0000000000000000000000000000000000001549
        // HBAR: 0x0001|0000|02|0128|00
        IPublicResolver(RESOLVER).setText(calliopeNode, "payment-preference",
            "0x00010000020128140000000000000000000000000000000000001549000100000201280");
        IPublicResolver(RESOLVER).setText(seleneNode, "payment-preference",
            "0x00010000020128140000000000000000000000000000000000001549000100000201280");
        console.log("ENSIP-31 payment preference set");

        // ── 9. Set ETH address records ────────────────────────────────────────
        IPublicResolver(RESOLVER).setAddr(calliopeNode, owner);
        IPublicResolver(RESOLVER).setAddr(seleneNode,   owner);
        IPublicResolver(RESOLVER).setAddr(lprNode,      owner);
        console.log("Address records set");

        vm.stopBroadcast();

        console.log("");
        console.log("=== lpr.eth fully configured on Sepolia ===");
        console.log("calliope.lpr.eth ENSIP-25: %s", calliope25Key);
        console.log("selene.lpr.eth   ENSIP-25: %s", selene25Key);
    }
}
