# 🎓 xchange - Student Skill Exchange Platform

A premium, trust-first marketplace where college students exchange skills, earn rewards, and build verified networks.

## 🌟 Key Features

### 🔐 Trust-First System
- **Demo-First Agreements**: Service providers submit sample work before commitments
- **Time-Lock Contracts**: Deadline-driven agreements with countdown timers
- **Trust Score**: Calculated from completion rate, on-time delivery, and profile completeness
- **Anonymous Chat**: Identity protection until mutual agreement

### 💼 Skill Exchange
- **Smart Matching**: AI-powered matching based on skills, college, and availability
- **Multiple Reward Types**:
  - 💰 Cash payments
  - ☕ Treat-based (Pizza, Coffee, Vouchers)
  - 🤝 Mutual skill exchange
- **Work Types**:
  - Soft Copy (any college)
  - Hard Copy (same college only)

### 📊 Campus Analytics
- Real-time skill demand heatmap
- Reward economy insights
- Network growth metrics
- Trending skills tracking

### 🤝 Networking
- Enable/disable networking mode
- Connect with peers across colleges
- Skill-based search and filtering
- Connection status tracking

### 🎯 Profile Features
- Verified skill proof cards (PDFs, links, GitHub repos)
- Portfolio uploads to Firebase Storage
- Social links integration
- Completion statistics

## 🚀 Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Custom CSS with modern design system
- **Authentication**: Firebase Google Auth
- **Database**: Cloud Firestore
- **Storage**: Firebase Storage
- **Charts**: Chart.js + react-chartjs-2
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Routing**: React Router v6
- **Date Handling**: date-fns

## 📦 Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd xchange

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔧 Firebase Setup

1. Create a Firebase project at https://console.firebase.google.com
2. Enable these services:
   - Authentication (Google provider)
   - Firestore Database
   - Storage
3. Copy your config to `src/firebase.js` (already done)
4. Apply security rules from `FIREBASE_SETUP.md`
5. (Optional) Create Firestore indexes when prompted

See **FIREBASE_SETUP.md** for detailed instructions.

## 🎨 Design System

### Color Palette
- Primary: Indigo (`#4f46e5`)
- Secondary: Emerald (`#10b981`)
- Accent: Amber (`#f59e0b`)
- Background: Slate (`#f8fafc`)

### Typography
- Headings: Outfit (800)
- Body: Inter (400-600)

### Components
- Cards with subtle shadows and hover effects
- Gradient buttons with smooth transitions
- Glassmorphism effects
- Rounded corners (8px-24px)

## 📱 Pages

1. **Login** - Google authentication with college email verification
2. **Home Feed** - Smart-matched requirements with search and filters
3. **Post Requirement** - Multi-step form with skill tagging
4. **Profile** - Editable profile with skill proofs
5. **Network** - Connect with verified students
6. **Insights** - Real-time campus analytics

## 🔒 Security

- Firestore security rules restrict data access
- Storage rules protect file uploads
- Anonymous chat until mutual agreement
- Email verification for college students

## 📊 Data Structure

```
Firestore Collections:
├── users (profiles, skills, trust scores)
├── requirements (posts, deadlines, rewards)
├── agreements (demos, messages, timers)
├── connections (networking, status)
└── skillProofs (portfolio items)
```

## 🌐 Deployment

```bash
# Build for production
npm run build

# Preview production build
npm run preview
```

Deploy the `dist` folder to:
- Netlify
- Vercel
- Firebase Hosting

Don't forget to:
- Add production domain to Firebase Auth authorized domains
- Set up Firebase hosting or configure CORS
- Monitor Firestore usage

## 🤝 Contributing

This is a student project. Contributions welcome!

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push and create a Pull Request

## 📄 License

MIT License - feel free to use for educational purposes

## 🎯 Roadmap

- [ ] Real-time messaging system
- [ ] Payment gateway integration
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Rating and review system
- [ ] Admin dashboard
- [ ] Multi-language support

## 🐛 Known Issues

- Firestore indexes need to be created on first query
- Some animations may lag on slower devices
- Mobile responsiveness needs fine-tuning

## 💡 Tips

- Enable networking mode to appear in the Network tab
- Add skill proofs to boost your trust score
- Complete profile increases match percentage
- Use treats for small tasks, cash for bigger projects

---

Built with ❤️ for students who believe in execution over documentation
