#!/bin/bash

# Script to add floating PickBot animations to all registration files

for file in reg3.html reg4.html reg5.html reg6.html reg7.html reg8.html; do
    echo "Updating $file..."
    
    # Add the keyframe animations after the last @keyframes block
    sed -i '' '/@keyframes.*{/,/}/a\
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
    
    # Update the pickbot-image CSS to include the animations
    sed -i '' 's/animation: scaleIn 0.8s ease 0.4s both;/animation: scaleIn 0.8s ease 0.4s both, pickbotGlow 3s ease-in-out infinite, pickbotFloat 4s ease-in-out infinite;/g' "$file"
    
    # Update hover animations
    sed -i '' 's/\.pickbot-image:hover { transform: scale(1.1); }/\.pickbot-image:hover { transform: scale(1.1); animation: scaleIn 0.8s ease 0.4s both, pickbotGlow 3s ease-in-out infinite, pickbotFloat 4s ease-in-out infinite; }/g' "$file"
    
    echo "Updated $file"
done

echo "All registration files updated with floating PickBot animations!"
