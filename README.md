# DonateLife - Organ & Blood Donation Platform

DonateLife is a comprehensive web platform designed to bridge the gap between organ/blood donors and those in need. Built with a focus on ease of use, speed, and reliability, it enables users to register as donors, request organ/blood donations, and manage inventory in real-time.

## 🚀 Features

### **For Users:**
- **Blood & Organ Donation:** Easy registration for donors with detailed health questionnaires.
- **Request Donation:** Seamless process for patients or hospitals to request specific blood types or organs.
- **Matchmaking:** Automated matching of donors and recipients based on blood type, organ type, and location.
- **Dashboard:** Personalized dashboard to track history, matches, and donation status.
- **Privacy First:** Secure handling of sensitive medical and personal data.

### **For Admins:**
- **Inventory Management:** Real-time tracking of blood bank supplies.
- **Donor/Recipient Verification:** Tools to verify and approve requests.
- **Analytics:** Visual insights into donation trends and critical shortages.

## 🛠 Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Vite
- **Backend/Database:** Firebase (Firestore, Auth)
- **State Management:** React Query, Context API
- **UI Components:** Shadcn UI, Lucide Icons

## 🏃‍♂️ Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/organ-donator.git
   cd organ-donator
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Environment Variables**
   Create a `.env` file in the root directory and add your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

## 🧪 Running Tests
(Coming soon)

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License
This project is licensed under the MIT License.
