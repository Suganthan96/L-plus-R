// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title  AgentRegistry — ERC-8004 Identity Registry
 * @notice On-chain registry for AI agents, following the ERC-8004 "Trustless Agents" draft.
 *         Each agent is an ERC-721 token whose URI resolves to a registration JSON.
 *
 * ERC-8004 ref: https://eips.ethereum.org/EIPS/eip-8004
 *
 * Registration JSON schema:
 * {
 *   "name":        "Calliope",
 *   "type":        "defi-guardian",
 *   "description": "...",
 *   "version":     "1.0.0",
 *   "owner":       "0x...",
 *   "services": [
 *     { "name": "A2A",   "endpoint": "https://..." },
 *     { "name": "ENS",   "endpoint": "calliope.lpr.eth" },
 *     { "name": "HCS",   "endpoint": "0.0.11741379" }
 *   ],
 *   "trust": { "guardianGuard": "0x...", "policy": "perActionCap=$50,dailyCap=$200" }
 * }
 *
 * Deployed on Hedera testnet (chain 296) for L+R — ETHGlobal Agentic Markets 2026.
 */
contract AgentRegistry {

    // ── ERC-721 state ──────────────────────────────────────────────────────────
    string  public name   = "L+R Agent Registry";
    string  public symbol = "LRAGENT";

    uint256 public totalAgents;

    mapping(uint256 => address)  private _owners;
    mapping(address => uint256)  private _balances;
    mapping(uint256 => address)  private _tokenApprovals;
    mapping(address => mapping(address => bool)) private _operatorApprovals;

    // ── ERC-8004 state ─────────────────────────────────────────────────────────
    mapping(uint256 => string)   private _agentURIs;    // agentId → metadata URI
    mapping(address => uint256[]) private _agentsByOwner;

    // ── Events ─────────────────────────────────────────────────────────────────
    event Transfer(address indexed from, address indexed to, uint256 indexed tokenId);
    event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId);
    event ApprovalForAll(address indexed owner, address indexed operator, bool approved);

    // ERC-8004 events
    event AgentRegistered(uint256 indexed agentId, address indexed owner, string agentURI);
    event AgentURIUpdated(uint256 indexed agentId, string newURI);
    event AgentDeactivated(uint256 indexed agentId);

    // ── Errors ─────────────────────────────────────────────────────────────────
    error NotOwner();
    error NotAuthorized();
    error NonexistentToken();
    error ZeroAddress();

    // ── ERC-721 ────────────────────────────────────────────────────────────────

    function balanceOf(address owner) public view returns (uint256) {
        if (owner == address(0)) revert ZeroAddress();
        return _balances[owner];
    }

    function ownerOf(uint256 tokenId) public view returns (address) {
        address owner = _owners[tokenId];
        if (owner == address(0)) revert NonexistentToken();
        return owner;
    }

    function tokenURI(uint256 tokenId) public view returns (string memory) {
        if (_owners[tokenId] == address(0)) revert NonexistentToken();
        return _agentURIs[tokenId];
    }

    function approve(address to, uint256 tokenId) public {
        address owner = ownerOf(tokenId);
        if (msg.sender != owner && !isApprovedForAll(owner, msg.sender)) revert NotAuthorized();
        _tokenApprovals[tokenId] = to;
        emit Approval(owner, to, tokenId);
    }

    function getApproved(uint256 tokenId) public view returns (address) {
        if (_owners[tokenId] == address(0)) revert NonexistentToken();
        return _tokenApprovals[tokenId];
    }

    function setApprovalForAll(address operator, bool approved) public {
        _operatorApprovals[msg.sender][operator] = approved;
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    function isApprovedForAll(address owner, address operator) public view returns (bool) {
        return _operatorApprovals[owner][operator];
    }

    function transferFrom(address from, address to, uint256 tokenId) public {
        address owner = ownerOf(tokenId);
        if (msg.sender != owner && getApproved(tokenId) != msg.sender && !isApprovedForAll(owner, msg.sender))
            revert NotAuthorized();
        if (from != owner) revert NotOwner();
        if (to == address(0)) revert ZeroAddress();
        _transfer(from, to, tokenId);
    }

    function supportsInterface(bytes4 interfaceId) public pure returns (bool) {
        return interfaceId == 0x80ac58cd // ERC-721
            || interfaceId == 0x5b5e139f // ERC-721Metadata
            || interfaceId == 0x01ffc9a7; // ERC-165
    }

    // ── ERC-8004 Identity Registry ─────────────────────────────────────────────

    /**
     * @notice Register a new agent. Mints an ERC-721 token; tokenId == agentId.
     * @param  owner    Address that owns and controls the agent.
     * @param  agentURI URI resolving to the ERC-8004 registration JSON.
     * @return agentId  The assigned agent ID (sequential, starting at 1).
     */
    function register(address owner, string calldata agentURI) external returns (uint256 agentId) {
        if (owner == address(0)) revert ZeroAddress();
        agentId = ++totalAgents;
        _mint(owner, agentId);
        _agentURIs[agentId] = agentURI;
        _agentsByOwner[owner].push(agentId);
        emit AgentRegistered(agentId, owner, agentURI);
    }

    /**
     * @notice Update an agent's metadata URI. Only the agent owner can call this.
     */
    function setAgentURI(uint256 agentId, string calldata newURI) external {
        if (ownerOf(agentId) != msg.sender) revert NotAuthorized();
        _agentURIs[agentId] = newURI;
        emit AgentURIUpdated(agentId, newURI);
    }

    /**
     * @notice Get all agentIds owned by an address.
     */
    function agentsByOwner(address owner) external view returns (uint256[] memory) {
        return _agentsByOwner[owner];
    }

    /**
     * @notice Get the agent URI (ERC-8004 metadata) for a given agentId.
     */
    function agentURI(uint256 agentId) external view returns (string memory) {
        if (_owners[agentId] == address(0)) revert NonexistentToken();
        return _agentURIs[agentId];
    }

    // ── Internal ───────────────────────────────────────────────────────────────

    function _mint(address to, uint256 tokenId) internal {
        _owners[tokenId]  = to;
        _balances[to]    += 1;
        emit Transfer(address(0), to, tokenId);
    }

    function _transfer(address from, address to, uint256 tokenId) internal {
        delete _tokenApprovals[tokenId];
        _balances[from] -= 1;
        _balances[to]   += 1;
        _owners[tokenId] = to;
        emit Transfer(from, to, tokenId);
    }
}
