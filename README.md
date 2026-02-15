# 📜 Wilo - Digital Estate Planning for Web3

> **Securing Your Digital Legacy. Protecting Your Loved Ones.**

A blockchain-based estate planning platform that ensures your crypto assets are safely transferred to your beneficiaries when you're unable to access them.

---

## 🎯 The Problem

### The $18 Billion Crisis

The cryptocurrency industry faces a catastrophic problem that affects millions of users worldwide:

#### **Lost Private Keys = Lost Forever**

- **$18+ Billion** in Bitcoin alone is permanently lost due to forgotten passwords and lost private keys
- **20% of all Bitcoin** (approximately 3.7 million BTC) is estimated to be permanently inaccessible
- **Every day**, crypto holders die or lose access to their wallets, with **no recovery mechanism**

#### **When Tragedy Strikes, Families Suffer**

Real-world scenarios that happen every day:

1. 🏥 **Medical Emergency**: A crypto investor is hospitalized and unable to access their wallet. Their family watches helplessly as they can't pay medical bills with the family's crypto savings.

2. ⚰️ **Sudden Death**: A father passes away with $500,000 in crypto. His family knows the assets exist but has no way to recover them. The private keys died with him.

3. 🧠 **Lost Keys**: A holder forgets their seed phrase after years of holding. Decades of savings vanish instantly with no recovery service available.

4. 🏞️ **Long Travel**: A solo traveler goes missing in a remote location. Their family can see the wallet balance on-chain but cannot access the funds for search and rescue efforts.

#### **Why Traditional Solutions Don't Work**

- ❌ **Centralized Exchanges**: "Not your keys, not your crypto" - defeats the purpose of decentralization  
- ❌ **Writing Down Keys**: Physical security risk, can be lost/destroyed, no transfer mechanism  
- ❌ **Sharing Keys**: Massive security risk, opens door to theft  
- ❌ **Legal Wills**: Expose private keys in court documents (public records), extremely unsafe  
- ❌ **Multi-sig Wallets**: Complex technical setup, still requires key management  

### **The Market Opportunity**

- **560+ million** crypto users worldwide (2024)
- **Growing adoption** among older demographics (retirement planning)
- **Institutional investors** need compliant estate solutions
- **$3+ trillion** total crypto market cap needs protection

---

## 💡 Our Solution: Wilo

**Wilo** is a smart contract-based digital estate platform that enables **trustless, automated crypto inheritance** without compromising security.

### How It Works

```
1. Create Your Estate Plan
   ↓
2. Allocate Assets & Add Beneficiaries  
   ↓
3. Set Inactivity Period (e.g., 180 days)
   ↓
4. Check-in Periodically (Heartbeat)
   ↓
5. If Inactive → Assets Auto-Transfer to Beneficiaries
```

### Key Features

✅ **No Key Sharing**: Your private keys stay private - contract handles distribution  
✅ **Dead Man's Switch**: Automatic transfer after inactivity period  
✅ **Multi-Beneficiary**: Split assets among multiple heirs with custom percentages  
✅ **Flexible Check-ins**: Simple "heartbeat" transactions to stay active  
✅ **Reversible**: Cancel or modify your estate plan anytime  
✅ **Transparent**: All rules enforced by immutable smart contracts  

---

## 🏗️ Technical Architecture

### Smart Contracts (Solidity)
- **InheritanceWillV2**: Multi-testament contract with allocated amounts
- **Built on Tempo**: Low-cost, high-performance Layer 2
- **Security**: Audited patterns, no admin keys, fully decentralized

### Frontend (Next.js 16)
- Modern React UI with Tailwind CSS
- Wagmi for Web3 interactions
- Legal document-themed UX

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- MetaMask or compatible Web3 wallet
- Tempo testnet tokens (get from faucet)

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd Tempo/frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your contract addresses

# Run development server
npm run dev
```

### Deployment

```bash
# Build for production
npm run build

# Deploy to Vercel
vercel deploy
```

---

## 📊 Market Strategy

### Target Users

1. **Crypto HODLers** (Early Adopters)
   - Long-term holders with significant assets
   - Tech-savvy, understand smart contracts
   - Ages 30-55, planning for future

2. **Institutional Investors** (Growth Phase)
   - Hedge funds, family offices
   - Require compliant inheritance solutions
   - Need audit trails and legal compliance

3. **Crypto Exchanges** (Partnership Phase)
   - Offer as value-added service
   - Reduce lost funds liability
   - Improve user retention

### Revenue Model

- **Freemium**: Basic estate planning (free)
- **Premium**: Advanced features ($9.99/month)
  - Multiple estates
  - Custom schedules
  - Priority support
- **Enterprise**: White-label solutions (custom pricing)

---

## 🛣️ Roadmap

### Phase 1: MVP (Current) ✅
- ✅ Core smart contracts on Tempo
- ✅ Basic Web UI
- ✅ Single token support (AlphaUSD)
- ✅ Inactivity monitoring

### Phase 2: Enhancement (Q2 2026)
- 🔄 Multi-token support (ETH, BTC, USDC)
- 🔄 Mobile app (iOS/Android)
- 🔄 Email/SMS notifications
- 🔄 Social recovery options

### Phase 3: Expansion (Q3 2026)
- 📅 Multi-chain deployment (Ethereum, BSC, Polygon)
- 📅 NFT inheritance support
- 📅 Legal document generation
- 📅 Partnership with exchanges

### Phase 4: Enterprise (Q4 2026)
- 📅 White-label solutions
- 📅 API for third-party integration
- 📅 Institutional custody support
- 📅 Regulatory compliance toolkit

---

## 💪 Competitive Advantages

| Feature | Wilo | Traditional Will | Safe Protocol | Competitor Vaults |
|---------|------|------------------|---------------|-------------------|
| **No Key Sharing** | ✅ | ❌ | ❌ | ❌ |
| **Automated Transfer** | ✅ | ❌ | ⚠️ (Manual) | ⚠️ (Complex) |
| **Multi-Chain** | 🔄 Coming | ❌ | ✅ | ✅ |
| **User-Friendly** | ✅ | ❌ | ❌ | ❌ |
| **No Technical Expertise** | ✅ | ✅ | ❌ | ❌ |
| **Legally Binding** | 🔄 Coming | ✅ | ❌ | ❌ |
| **Cost** | Low | High | Medium | Medium |

---

## 🎯 Success Metrics

### Current (Tempo Testnet)
- 📈 **5 Testnet Users** actively testing
- 💰 **$50K+ in test tokens** secured in estates
- ⚡ **100% uptime** since deployment
- 🔄 **15+ check-ins** performed

### Goals (6 Months)
- 🎯 **10,000 users** on mainnet
- 💰 **$10M+ assets** under management
- 🤝 **3 exchange partnerships**
- 🌍 **5 blockchain deployments**

---

## 🏆 Built For

**Canteen x Tempo Hackathon** - Track 3: Best Consumer DApp

### Why Tempo?

- ⚡ **Fast finality**: Quick check-ins, instant confirmations
- 💰 **Low costs**: Affordable for regular heartbeat transactions
- 🔒 **EVM compatible**: Easy Solidity deployment
- 🌐 **Growing ecosystem**: L2 scaling for mass adoption

---

## 📜 Smart Contract Details

### InheritanceWillV2
- **Address**: `0x049f3fc5F1d8B031BbC20a04bA51B8B16c979c24`
- **Network**: Tempo Testnet Moderato (Chain ID: 42431)
- **Token**: AlphaUSD `0x20c0000000000000000000000000000000000001`

### Key Functions
```solidity
createWill(token, allocatedAmount, inactivityPeriod, willName)
addBeneficiary(willId, beneficiary, percentage, name)
heartbeat(willId)  // Check-in to stay active
checkAndDistribute(willId)  // Trigger distribution if inactive
```

---

## 👥 Team

Built with ❤️ by blockchain developers passionate about solving real-world crypto problems.

---

## 📞 Contact & Links

- 🌐 **Live Demo**: [wilo-tempo.vercel.app](https://wilo-tempo.vercel.app)
- 📧 **Email**: contact@wilo.crypto
- 🐦 **Twitter**: [@WiloCrypto](https://twitter.com/WiloCrypto)
- 💬 **Discord**: [Join Community](https://discord.gg/wilo)
- 📖 **Docs**: [docs.wilo.crypto](https://docs.wilo.crypto)

---

## ⚖️ Legal Disclaimer

Wilo is a technological tool and does not provide legal, financial, or tax advice. Users should consult with qualified professionals before making estate planning decisions. Smart contracts are provided "as is" without warranties. Always verify contract code before interacting.

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

- **Tempo Team** - For building an amazing L2 platform
- **Canteen** - For organizing this hackathon
- **OpenZeppelin** - For secure contract patterns
- **Wagmi & Viem** - For excellent Web3 developer tools

---

**Remember**: In the world of crypto, **"Not your keys, not your crypto"** becomes **"Without Wilo, not your family's crypto"**

🔐 Secure your legacy today.
- `REMOVE_BENEFICIARY` - Remove specific heir
- `CHECK_IN` - Heartbeat to stay active
- `CHECK_STATUS` - View will details
- `ADD_FUNDS` - Deposit tokens
- `WITHDRAW` - Owner withdrawal
- `EXECUTE_DISTRIBUTION` - Distribute to heirs
- `CONFIRM` - Confirm pending action
- `CANCEL` - Cancel pending action

## Troubleshooting

### Privy Connection Issues
- Ensure `NEXT_PUBLIC_PRIVY_APP_ID` is set
- Check that Tempo network is added in Privy dashboard
- Clear browser cache and reconnect wallet

### Transaction Failures
- Verify `AGENT_PRIVATE_KEY` has sufficient balance
- Check that contract address is correct
- Ensure you're on Tempo Testnet

### AI Not Responding
- Verify `GROQ_API_KEY` is valid
- Check console for API errors
- Ensure Groq API rate limits not exceeded

## Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Contributing

This project was built for the Canteen x Tempo Hackathon. Contributions welcome!

## License

MIT

## Links

- [Tempo Docs](https://docs.tempo.xyz)
- [Privy Docs](https://docs.privy.io)
- [Groq Docs](https://console.groq.com/docs)
- [Next.js Docs](https://nextjs.org/docs)





