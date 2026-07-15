# 1. Initialize your local Cloudflare D1 instance
npx wrangler d1 create trendhive-d1

# 2. Run the SQL schema to build your local relational tables
npx wrangler d1 execute trendhive-d1 --local --file=./schema.sql

# 3. Spin up your local Edge environment mimicking Cloudflare Workers & D1
npx wrangler dev

# 4. Once tested, publish your relational tables to production D1
npx wrangler d1 execute trendhive-d1 --remote --file=./schema.sql

# 5. Deploy your serverless compute worker to the edge
npx wrangler deploy