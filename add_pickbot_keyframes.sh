#!/bin/bash

# Script to add PickBot keyframes to remaining registration files

for file in reg5.html reg6.html reg7.html reg8.html; do
    echo "Adding PickBot keyframes to $file..."
    
    # Add the keyframes after the last @keyframes block
    sed -i '' '/@keyframes scaleIn {/,/}/a\
\
    /* PickBot floating animations from impact page */\
    @keyframes pickbotGlow {\
      0%   { filter: drop-shadow(0 0 6px #b3ecff) drop-shadow(0 0 12px #4DB8FF); }\
      50%  { filter: drop-shadow(0 0 14px #4DB8FF) drop-shadow(0 0 28px #1a8cff); }\
      100% { filter: drop-shadow(0 0 6px #b3ecff) drop-shadow(0 0 12px #4DB8FF); }\
    }\
\
    @keyframes pickbotFloat {\
      0%, 100% { transform: translateY(0); }\
      50% { transform: translateY(-12px); }\
    }' "$file"
    
    echo "Updated $file"
done

echo "All remaining registration files updated with PickBot keyframes!"
