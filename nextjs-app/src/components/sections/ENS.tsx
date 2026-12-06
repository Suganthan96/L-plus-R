'use client';

import { useState } from 'react';

// ERC-7930 encoder (client-side, same logic as agents/src/tools/ens.ts)
function encodeErc7930(chainId: number, address: string): string {
  const chainHex = chainId.toString(16);
  const chainPadded = chainHex.length % 2 === 1 ? '0' + chainHex : chainHex;
  const chainRefLen = (chainPadded.length / 2).toString(16).padStart(2, '0');
  return '0x0001' + '0000' + chainRefLen + chainPadded + '14' + address.slice(2).toLowerCase();
}

function buildEnsip25Key(registry: string, agentId: number, chainId: number): string {
  return `agent-registration[${encodeErc7930(chainId, registry)}][${agentId}]`;
}

const REGISTRY    = '0xc98c0DEd35a8606d0536282643238Fd3a6871B48';
const CHAIN       = 296;
const calliope25  = buildEnsip25Key(REGISTRY, 1, CHAIN);
const selene25    = buildEnsip25Key(REGISTRY, 2, CHAIN);

type Tab = 'ensip25' | 'ensip26' | 'ensip28' | 'ensip31';

const TABS: { id: Tab; label: string; badge: string }[] = [
  { id: 'ensip25', label: 'ENSIP-25', badge: 'Registration' },
  { id: 'ensip26', label: 'ENSIP-26', badge: 'Context' },
  { id: 'ensip28', label: 'ENSIP-28', badge: 'Accounts' },
  { id: 'ensip31', label: 'ENSIP-31', badge: 'Payments' },
];

function Code({ children }: { children: string }) {
  return (
    <pre style={{
      background: '#0d0d0d',
      border: '1px solid rgba(255,255,255,.08)',
      borderRadius: 8,
      padding: '12px 14px',
      fontSize: 11,
      lineHeight: 1.6,
      overflowX: 'auto',
      color: 'rgba(255,255,255,.7)',
      fontFamily: 'Monaco, Menlo, monospace',
      whiteSpace: 'pre-wrap',
      wordBreak: 'break-all',
    }}>
      {children}
    </pre>
  );
}

function Badge({ color, children }: { color: string; children: string }) {
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 8px',
      borderRadius: 99,
      fontSize: 10,
      fontWeight: 600,
      letterSpacing: '.04em',
      textTransform: 'uppercase' as const,
      background: color + '22',
      color,
      border: `1px solid ${color}44`,
    }}>
      {children}
    </span>
  );
}

function AgentCard({ name, ensName, color, agentId }: { name: string; ensName: string; color: string; agentId: number }) {
  return (
    <div style={{
      flex: 1,
      minWidth: 260,
      background: '#111',
      border: `1px solid ${color}33`,
      borderRadius: 12,
      padding: 20,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{
          width: 36,
          height: 36,
          borderRadius: '50%',
          background: color + '22',
          border: `1px solid ${color}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 14,
          fontWeight: 700,
          color,
        }}>
          {name[0]}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14, color: '#fff' }}>{name}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,.4)' }}>{ensName}</div>
        </div>
        <Badge color={color}>{`Agent ${agentId}`}</Badge>
      </div>
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', fontFamily: 'monospace', wordBreak: 'break-all' }}>
        ERC-8004 #{agentId} · Hedera testnet
      </div>
    </div>
  );
}

export default function ENSSection() {
  const [tab, setTab] = useState<Tab>('ensip25');

  return (
    <section id="ens" style={{
      padding: '100px 24px',
      maxWidth: 900,
      margin: '0 auto',
    }}>
      {/* Header */}
      <div className="reveal" style={{ marginBottom: 56 }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          marginBottom: 16,
          color: 'rgba(255,255,255,.35)',
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '.12em',
          textTransform: 'uppercase',
        }}>
          <span style={{
            width: 24,
            height: 1,
            background: 'rgba(255,255,255,.2)',
            display: 'inline-block',
          }} />
          ENS · 05
        </div>
        <h2 style={{
          fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 200,
          letterSpacing: '-.02em',
          color: '#fff',
          marginBottom: 16,
        }}>
          On-chain identity,<br />
          <span style={{ color: '#a78bfa' }}>fully verified.</span>
        </h2>
        <p style={{
          fontSize: 15,
          lineHeight: 1.7,
          color: 'rgba(255,255,255,.5)',
          maxWidth: 560,
        }}>
          Calliope and Selene carry cryptographic identities anchored to both Ethereum Name Service
          and the ERC-8004 Agent Registry on Hedera — discoverable by any agent that knows their ENS name.
        </p>
      </div>

      {/* Agent cards */}
      <div className="reveal reveal-1" style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 40 }}>
        <AgentCard name="Calliope" ensName="calliope.lpr.eth" color="#a78bfa" agentId={1} />
        <AgentCard name="Selene"   ensName="selene.lpr.eth"   color="#7dd3fc" agentId={2} />
      </div>

      {/* ENSIP tabs */}
      <div className="reveal reveal-2">
        {/* Tab bar */}
        <div style={{
          display: 'flex',
          gap: 4,
          marginBottom: 20,
          overflowX: 'auto',
          paddingBottom: 2,
        }}>
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                padding: '7px 14px',
                borderRadius: 8,
                border: tab === t.id
                  ? '1px solid rgba(167,139,250,.4)'
                  : '1px solid rgba(255,255,255,.08)',
                background: tab === t.id ? 'rgba(167,139,250,.1)' : 'transparent',
                color: tab === t.id ? '#a78bfa' : 'rgba(255,255,255,.4)',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all .15s',
              }}
            >
              {t.label}
              <span style={{
                marginLeft: 6,
                fontSize: 10,
                opacity: .6,
              }}>
                {t.badge}
              </span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{
          background: '#111',
          border: '1px solid rgba(255,255,255,.08)',
          borderRadius: 12,
          padding: 24,
        }}>

          {tab === 'ensip25' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>
                    Agent Registration Attestation
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,.45)', lineHeight: 1.6 }}>
                    Sets a text record on the ENS name linking it to an ERC-8004 agent registry entry.
                    Any client can verify an agent&apos;s ENS identity without trusting the agent itself.
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', marginBottom: 6, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                    Calliope · calliope.lpr.eth
                  </div>
                  <Code>{`// ERC-7930 registry address (Hedera testnet, chain 296):
// encodeErc7930(296, "0xc98c0DEd…B48")
// → 0x0001000002012814c98c0ded35a8606d0536282643238fd3a6871b48

setText("calliope.lpr.eth", "${calliope25}", "1")`}
                  </Code>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', marginBottom: 6, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                    Selene · selene.lpr.eth
                  </div>
                  <Code>{`setText("selene.lpr.eth", "${selene25}", "1")`}</Code>
                </div>
                <div style={{
                  padding: '10px 14px',
                  background: 'rgba(167,139,250,.06)',
                  border: '1px solid rgba(167,139,250,.15)',
                  borderRadius: 8,
                  fontSize: 12,
                  color: 'rgba(167,139,250,.8)',
                  lineHeight: 1.6,
                }}>
                  <strong>Verification:</strong> resolve the text record → non-empty value means attestation is valid.
                  Registry address encoded as ERC-7930 interoperable address (version 1, EIP-155 chain type).
                </div>
              </div>
            </div>
          )}

          {tab === 'ensip26' && (
            <div>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>
                  Agent Context &amp; Service Endpoints
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,.45)', lineHeight: 1.6 }}>
                  <code style={{ background: 'rgba(255,255,255,.08)', padding: '1px 5px', borderRadius: 4 }}>agent-context</code> describes the agent.
                  {' '}<code style={{ background: 'rgba(255,255,255,.08)', padding: '1px 5px', borderRadius: 4 }}>agent-endpoint[protocol]</code> gives service URLs.
                  Clients discover Calliope and Selene by name, then connect to their MCP or A2A interfaces.
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', marginBottom: 6, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                    agent-context (calliope.lpr.eth)
                  </div>
                  <Code>{JSON.stringify({
                    name: 'Calliope',
                    role: 'defi-guardian-strategist',
                    description: 'Left ear of L+R. Monitors Bonzo Finance HF on Hedera, proposes REPAY/ADD_COLLATERAL/SWAP.',
                    system: 'L+R',
                    'erc8004-registry': REGISTRY,
                    'erc8004-chain': CHAIN,
                    'erc8004-agent-id': 1,
                  }, null, 2)}</Code>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', marginBottom: 6, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                    endpoint records
                  </div>
                  <Code>{`agent-endpoint[mcp] = "https://lpr.demo/calliope/mcp"
agent-endpoint[a2a] = "https://lpr.demo/calliope/a2a"
agent-endpoint[web] = "https://lpr.vercel.app"`}</Code>
                </div>
              </div>
            </div>
          )}

          {tab === 'ensip28' && (
            <div>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>
                  Name-Owned Accounts
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,.45)', lineHeight: 1.6 }}>
                  Links the ENS name to guardian wallet addresses via EIP-712 signed consent.
                  Each account must sign a <code style={{ background: 'rgba(255,255,255,.08)', padding: '1px 5px', borderRadius: 4 }}>Consent</code> struct
                  with an expiry, proving it owns the name without on-chain gas.
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <Code>{`// ENSIP-28 record keys:
accounts[296] = abi.encode(0xD32432814ECF32035087929D4653315A20c3ba98)

// EIP-712 consent struct:
Consent {
  bytes32 node;          // namehash("calliope.lpr.eth")
  uint256 accountChainId; // 296 (Hedera testnet)
  address account;       // 0xD32432...98
  uint256 expiresAt;     // Unix timestamp ≤ 2 years out
}

// Domain:
{
  name: "ENS Name Owned Accounts",
  version: "1",
  chainId: 1  // ENS records chain (Ethereum mainnet)
}`}</Code>
                <div style={{
                  padding: '10px 14px',
                  background: 'rgba(125,211,252,.06)',
                  border: '1px solid rgba(125,211,252,.15)',
                  borderRadius: 8,
                  fontSize: 12,
                  color: 'rgba(125,211,252,.8)',
                  lineHeight: 1.6,
                }}>
                  <strong>Note:</strong> verified owned accounts are not payment addresses — use ENSIP-1/9 address records for payments.
                  ENSIP-28 proves custody, not preferred receive address.
                </div>
              </div>
            </div>
          )}

          {tab === 'ensip31' && (
            <div>
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#fff', marginBottom: 4 }}>
                  Payment Preferences
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,.45)', lineHeight: 1.6 }}>
                  Declares which assets the guardian prefers to receive, encoded as ERC-7930 interoperable addresses
                  concatenated in preference order. Senders pick the asset; the record guides chain/token selection.
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', marginBottom: 6, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                    decoded preference list
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {[
                      { rank: 1, asset: 'USDC', chain: 'Hedera testnet', chainId: 296, address: '0x0000000000000000000000000000000000001549', color: '#4ade80' },
                      { rank: 2, asset: 'HBAR (native)', chain: 'Hedera testnet', chainId: 296, address: null, color: '#7dd3fc' },
                    ].map(e => (
                      <div key={e.rank} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '10px 14px',
                        background: '#0d0d0d',
                        border: '1px solid rgba(255,255,255,.07)',
                        borderRadius: 8,
                      }}>
                        <span style={{ color: 'rgba(255,255,255,.25)', fontSize: 12, minWidth: 16 }}>#{e.rank}</span>
                        <Badge color={e.color}>{e.asset}</Badge>
                        <span style={{ fontSize: 11, color: 'rgba(255,255,255,.35)' }}>chain {e.chainId} · {e.chain}</span>
                        {e.address && <span style={{ fontSize: 10, color: 'rgba(255,255,255,.2)', fontFamily: 'monospace', marginLeft: 'auto' }}>{e.address.slice(0, 10)}…</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: 'rgba(255,255,255,.35)', marginBottom: 6, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
                    raw record (ERC-7930 concatenated)
                  </div>
                  <Code>{`payment-preference = ` + encodePaymentPref()}</Code>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* API badge */}
      <div className="reveal reveal-3" style={{ marginTop: 20 }}>
        <a
          href="/api/ens"
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            background: '#111',
            border: '1px solid rgba(255,255,255,.08)',
            borderRadius: 8,
            fontSize: 12,
            color: 'rgba(255,255,255,.45)',
            transition: 'border-color .15s',
          }}
        >
          <span style={{ color: '#4ade80', fontSize: 10 }}>●</span>
          GET /api/ens — live ENSIP data
          <span style={{ opacity: .4, fontSize: 10 }}>↗</span>
        </a>
      </div>
    </section>
  );
}

function encodePaymentPref(): string {
  // USDC on Hedera testnet (chain 296)
  const usdc = '0001' + '0000' + '02' + '0128' + '14' + '0000000000000000000000000000000000001549';
  // Native HBAR
  const hbar = '0001' + '0000' + '02' + '0128' + '00';
  return '0x' + usdc + hbar;
}
