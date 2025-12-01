# Spotify Data Pipeline Dashboard

A production-grade frontend for visualizing Spotify data processed via AWS ETL pipeline (Lambda -> S3 -> Glue -> Athena).

## Features

- **Dashboard**: Real-time KPIs (Total Tracks, Playlists, Popular Artists).
- **Charts**: Visualizations using Recharts (Bar, Donut, Line).
- **Tracks**: Searchable data table of processed tracks.
- **S3 Browser**: Browse and download raw/transformed files from S3.
- **AWS Integration**: Built-in API layer using AWS SDK v3.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS (Spotify Theme)
- **Charts**: Recharts
- **Icons**: Lucide React
- **AWS SDK**: @aws-sdk/client-s3, @aws-sdk/client-athena, @aws-sdk/client-lambda

## Getting Started

### Prerequisites

- Node.js 18+
- AWS Credentials (optional for mock mode)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd spotify-dashboard
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables (optional):
   Create a `.env.local` file:
   ```env
   AWS_REGION=us-east-2
   AWS_ACCESS_KEY_ID=your_access_key
   AWS_SECRET_ACCESS_KEY=your_secret_key
   S3_BUCKET_NAME=your_bucket_name
   ATHENA_DATABASE=spotify_analysis_db
   ATHENA_OUTPUT_LOCATION=s3://your-bucket/athena-results/
   ```
   *Note: The application requires valid AWS credentials to fetch real data.*

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub.
2. Import the project into Vercel.
3. Add environment variables in Vercel project settings.
4. Deploy.

### Netlify

1. Push to GitHub.
2. Import into Netlify.
3. Set build command to `npm run build`.
4. Set publish directory to `.next`.
5. Add environment variables.

## Project Structure

- `app/`: Next.js App Router pages and API routes.
- `components/`: Reusable UI components and charts.
- `lib/`: Utility functions and AWS client configuration.
- `hooks/`: Custom React hooks.

## AWS Integration

The application uses Next.js API Routes (`app/api/*`) as a backend-for-frontend layer. These routes use the AWS SDK v3 to directly query Athena and list S3 objects.

- `api/stats`: Queries Athena for dashboard KPIs.
- `api/charts`: Queries Athena for visualization data.
- `api/tracks`: Queries Athena for album/track details.
- `api/s3`: Lists objects directly from S3 using `ListObjectsV2Command`.
