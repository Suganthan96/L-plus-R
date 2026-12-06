// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * Minimal ENS resolver for lpr.eth on Sepolia (ENSv2)
 * Supports setText/text, setAddr/addr, supportsInterface
 * Owner-only writes, any reader.
 */
contract SimpleResolver {
    address public immutable owner;

    mapping(bytes32 => mapping(string => string)) private _texts;
    mapping(bytes32 => address) private _addrs;

    event TextChanged(bytes32 indexed node, string key, string value);
    event AddrChanged(bytes32 indexed node, address a);

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "not owner");
        _;
    }

    function setText(bytes32 node, string calldata key, string calldata value) external onlyOwner {
        _texts[node][key] = value;
        emit TextChanged(node, key, value);
    }

    function text(bytes32 node, string calldata key) external view returns (string memory) {
        return _texts[node][key];
    }

    function setAddr(bytes32 node, address a) external onlyOwner {
        _addrs[node] = a;
        emit AddrChanged(node, a);
    }

    function addr(bytes32 node) external view returns (address) {
        return _addrs[node];
    }

    function supportsInterface(bytes4 interfaceID) external pure returns (bool) {
        return interfaceID == 0x01ffc9a7  // ERC-165
            || interfaceID == 0x59d1d43c  // ITextResolver
            || interfaceID == 0xf1cb7e06  // IAddrResolver
            || interfaceID == 0x3b3b57de; // IAddressResolver
    }
}
