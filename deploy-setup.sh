#!/bin/bash
# Quick deployment setup script for BFHL

echo "🚀 BFHL Deployment Setup"
echo "======================="

# Check if git is initialized
if [ ! -d .git ]; then
    echo "📦 Initializing Git repository..."
    git init
    git add .
    git commit -m "Initial commit: BFHL full stack challenge"
    git branch -M main
    echo "✅ Git repository initialized"
else
    echo "✅ Git repository already initialized"
fi

# Create .env files if they don't exist
if [ ! -f backend/.env ]; then
    echo "PORT=3000" > backend/.env
    echo "✅ Created backend/.env"
fi

if [ ! -f frontend/.env ]; then
    echo "VITE_API_URL=http://localhost:3000" > frontend/.env
    echo "✅ Created frontend/.env"
fi

echo ""
echo "Next steps:"
echo "1. Update your GitHub remote:"
echo "   git remote add origin https://github.com/YOUR_USERNAME/srm-fullstack-challenge.git"
echo ""
echo "2. Push to GitHub:"
echo "   git push -u origin main"
echo ""
echo "3. Deploy backend (Render):"
echo "   - Go to https://render.com"
echo "   - Connect GitHub repo"
echo "   - Build: npm install"
echo "   - Start: node backend/server.js"
echo ""
echo "4. Deploy frontend (Vercel):"
echo "   - Go to https://vercel.com"
echo "   - Import GitHub repo"
echo "   - Root: frontend"
echo "   - Build: npm run build"
echo ""
echo "5. Update frontend/.env with deployed backend URL"
echo "   - Redeploy frontend"
echo ""
echo "✨ Done! See DEPLOYMENT.md for detailed instructions"
