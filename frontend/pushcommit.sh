#!/bin/bash
set -e

current_branch=$(git branch --show-current)

# Ensure it's the correct branch
if [[ $current_branch == frontend-V* ]]; then
  echo "Working on branch: $current_branch"
else
  echo "❌ Not on a 'frontend-v*' branch. Aborting."
  exit 1
fi

# Perform git operations
echo "🔄 Fetching..."
git fetch

echo "📥 Pulling with rebase..."
git pull --rebase

echo "🚀 Pushing to origin/$current_branch..."
git push -u origin "$current_branch"

echo "✅ Done."
