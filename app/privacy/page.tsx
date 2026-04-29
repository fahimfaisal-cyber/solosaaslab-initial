export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="glass-card rounded-3xl p-8 md:p-12 prose prose-invert prose-cyan max-w-none">
        <h1>Privacy Policy</h1>
        <p className="lead">Last updated: April 2026</p>
        
        <h2>1. Data Collection</h2>
        <p>
          We collect basic profile information (such as your name, email, and OAuth profile image) when you sign in using Google, GitHub, or Discord. 
        </p>

        <h2>2. Data Storage & Security</h2>
        <p>
          Your data is stored securely in our databases. We do not sell your personal information or email addresses to third parties under any circumstances.
        </p>

        <h2>3. Public Data</h2>
        <p>
          Information you explicitly add to your Profile (such as Bio, Skills, Education, and Social Links) is publicly visible to other users. Your private email address remains hidden.
        </p>

        <h2>4. Data Deletion</h2>
        <p>
          If you wish to delete your account and all associated data, please contact our support team.
        </p>
        
        <hr />
        <p>
          For privacy inquiries, contact: <a href="mailto:editor@solostack.tech">editor@solostack.tech</a>
        </p>
      </div>
    </div>
  );
}
