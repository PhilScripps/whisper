// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {FHE, euint32, euint8, ebool, externalEuint32, externalEuint8} from "@fhevm/solidity/lib/FHE.sol";
import {SepoliaConfig} from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title WhisperChain - Encrypted whispers using Zama FHEVM
/// @notice Single-contract DApp storing encrypted short messages. Frontend encrypts input and decrypts handles using the exact flow from Zama template.
contract Whisper is SepoliaConfig {
    /// @dev Messages are capped to 32 bytes and encoded into 8 chunks of euint32 (8 * 4 = 32 bytes).
    struct WhisperMsg {
        address from;
        address to;
        uint64 createdAt;
        bool burnAfterRead; // reserved; kept for storage layout compatibility
        // encrypted content (32 bytes total)
        euint32[8] chunks32; // 8 x 4 bytes = 32 bytes
        // encrypted status per recipient (0=unread,1=read)
        euint8 readFlag;
    }

    uint256 private _nextId;
    mapping(uint256 => WhisperMsg) private _messages;
    mapping(address => uint256[]) private _receivedIds;
    mapping(address => uint256[]) private _sentIds;

    event WhisperCreated(uint256 indexed id, address indexed from, address indexed to);
    event WhisperRead(uint256 indexed id, address indexed reader);
    event WhisperBurned(uint256 indexed id);

    constructor() {
        _nextId = 1;
    }

    /// @notice Create a new encrypted whisper to `to`.
    /// @param encChunks32 8 encrypted u32 chunks
    /// @param inputProof proof returned by Relayer SDK encrypt()
    function createWhisper(
        externalEuint32[8] calldata encChunks32,
        bytes calldata inputProof,
        address to
    ) external returns (uint256 id) {
        id = _nextId++;

        WhisperMsg storage m = _messages[id];
        m.from = msg.sender;
        m.to = to;
        m.createdAt = uint64(block.timestamp);

        // Import input handles into encrypted domain
        for (uint256 i = 0; i < 8; ++i) {
            euint32 v = FHE.fromExternal(encChunks32[i], inputProof);
            m.chunks32[i] = v;
            // Grant decrypt permissions to contract and recipient
            FHE.allowThis(m.chunks32[i]);
            FHE.allow(m.chunks32[i], to);
        }
        m.readFlag = FHE.asEuint8(0);
        // Keep default; encrypted path controls behavior
        m.burnAfterRead = false;

        // Give readFlag permissions
        FHE.allowThis(m.readFlag);
        FHE.allow(m.readFlag, to);

        _receivedIds[to].push(id);
        _sentIds[msg.sender].push(id);

        emit WhisperCreated(id, msg.sender, to);
    }

    /// @notice Returns encrypted content (handles) for a given message id if caller is recipient.
    /// @dev Any user can fetch handles, but only recipient will be able to decrypt via ACL and relayer.
    function getWhisper(uint256 id)
        external
        view
        returns (
            address from,
            address to,
            uint64 createdAt,
            euint32[8] memory chunks32,
            euint8 readFlag
        )
    {
        WhisperMsg storage m = _messages[id];
        from = m.from;
        to = m.to;
        createdAt = m.createdAt;
        chunks32 = m.chunks32;
        readFlag = m.readFlag;
    }

    /// @notice Mark as read and (optionally) burn encrypted content using FHE logic. Caller must be recipient to get ACL benefits.
    /// @param id whisper id
    /// @param encBurnFlag encrypted u8 flag (0 keep, 1 burn) supplied by frontend when reading; allows privacy-preserving control
    /// @param inputProof proof for encBurnFlag
    function markReadAndMaybeBurn(
        uint256 id,
        externalEuint8 encBurnFlag,
        bytes calldata inputProof
    ) external {
        WhisperMsg storage m = _messages[id];
        require(m.to != address(0), "invalid id");

        // readFlag' := 1
        euint8 one = FHE.asEuint8(1);
        m.readFlag = one;
        FHE.allowThis(m.readFlag);
        FHE.allow(m.readFlag, m.to);

        // Decide burn via encrypted select
        euint8 burn = FHE.fromExternal(encBurnFlag, inputProof);
        ebool shouldBurn = FHE.eq(burn, one);

        // Replace content with zeros if burn
        euint32 zero32 = FHE.asEuint32(0);
        for (uint256 i = 0; i < 8; ++i) {
            m.chunks32[i] = FHE.select(shouldBurn, zero32, m.chunks32[i]);
            FHE.allowThis(m.chunks32[i]);
            FHE.allow(m.chunks32[i], m.to);
        }

        emit WhisperRead(id, msg.sender);
        // Emitting burn event regardless would leak; only emit if encrypted path would choose burn is not visible.
        // We emit a generic event that a read occurred. Frontend can decrypt to confirm zero content.
    }

    /// @notice Helper: list received ids for caller
    function listReceived() external view returns (uint256[] memory) {
        return _receivedIds[msg.sender];
    }

    /// @notice Helper: list sent ids for caller
    function listSent() external view returns (uint256[] memory) {
        return _sentIds[msg.sender];
    }
}


