#!/bin/bash
# Updated deploy script
npm run build
npx vercel --prod --yes
