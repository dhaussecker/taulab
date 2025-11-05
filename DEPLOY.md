# TAUlab Dashboard - Railway Deployment Guide

This guide will help you deploy your TAUlab Dashboard to Railway.

## Prerequisites

- GitHub account
- Railway account (sign up at https://railway.app)
- Your code pushed to a GitHub repository

## Step 1: Push Code to GitHub

If you haven't already, push your code to GitHub:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## Step 2: Set Up Railway Project

1. Go to https://railway.app and sign in
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your TAUlab repository
5. Railway will automatically detect your Node.js app

## Step 3: Configure Build Settings

Railway should auto-detect the following from your `package.json`:

- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`

These are already configured in your `railway.json` file.

## Step 4: Add PostgreSQL Database (Optional)

Your app currently uses in-memory storage, which means data will be lost when the app restarts. To persist data:

1. In your Railway project, click **"New"** → **"Database"** → **"Add PostgreSQL"**
2. Railway will automatically:
   - Create the database
   - Set the `DATABASE_URL` environment variable
3. After the database is provisioned, run migrations:
   - Go to your service settings
   - Under "Deploy", add a custom build command:
     ```
     npm install && npm run db:push && npm run build
     ```

## Step 5: Set Environment Variables

Railway automatically sets:
- `PORT` - The port your app should listen on
- `DATABASE_URL` - PostgreSQL connection string (if you added the database)

You can add additional variables in the **Variables** tab:
- `NODE_ENV=production` (automatically set by Railway)

## Step 6: Deploy

1. Railway will automatically deploy your app
2. Wait for the deployment to complete (check the logs)
3. Once deployed, Railway will provide you with a URL like:
   `https://your-app-name.up.railway.app`

## Step 7: Access Your App

Click on the generated URL to access your deployed TAUlab Dashboard!

## Monitoring and Logs

- **View Logs**: Click on your service → "Deployments" → Select deployment → "View Logs"
- **Metrics**: Railway provides CPU, memory, and network usage metrics
- **Restart**: If needed, you can manually restart from the service menu

## Troubleshooting

### Build Fails

- Check the build logs in Railway
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility

### App Crashes on Start

- Check the runtime logs
- Verify `DATABASE_URL` is set if using PostgreSQL
- Ensure `PORT` environment variable is being used (already configured in `server/index.ts`)

### Data Not Persisting

- Make sure you've added the PostgreSQL database
- Run migrations with `npm run db:push`
- Update your storage implementation to use Drizzle ORM instead of MemStorage

## Next Steps: Switch to PostgreSQL

To switch from in-memory storage to PostgreSQL:

1. Create a new storage class that implements the `IStorage` interface using Drizzle ORM
2. Update `server/storage.ts` to export the database-backed storage
3. Run `npm run db:push` to apply the schema
4. Redeploy on Railway

## Custom Domain (Optional)

1. In Railway, go to your service settings
2. Click **"Settings"** → **"Domains"**
3. Click **"Custom Domain"**
4. Follow the instructions to configure your DNS

## Updating Your App

To deploy updates:

```bash
git add .
git commit -m "Your update message"
git push
```

Railway will automatically detect the push and redeploy your app.

## Cost

- Railway offers a **free tier** with 500 hours/month (enough for one service)
- PostgreSQL database is included in the free tier
- Monitor your usage in the Railway dashboard

---

For more help, visit:
- Railway Docs: https://docs.railway.app
- Railway Discord: https://discord.gg/railway
