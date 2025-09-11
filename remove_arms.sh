#!/bin/bash

# Script to remove arm elements from all registration files

for file in reg3.html reg4.html reg5.html reg6.html reg7.html reg8.html; do
    echo "Removing arms from $file..."
    
    # Remove pickbot-character wrapper CSS
    sed -i '' '/\.pickbot-character {/,/}/d' "$file"
    
    # Remove pickbot-arm CSS
    sed -i '' '/\.pickbot-arm {/,/}/d' "$file"
    sed -i '' '/\.pickbot-arm\.left {/,/}/d' "$file"
    sed -i '' '/\.pickbot-arm\.right {/,/}/d' "$file"
    
    # Remove arm-related comments
    sed -i '' '/Pickbot wrapper to position arms/d' "$file"
    sed -i '' '/Arms overlay/d' "$file"
    sed -i '' '/JS repositions dynamically/d' "$file"
    
    # Remove HTML arm elements
    sed -i '' '/<div class="pickbot-character">/,/<\/div>/c\
        <img src="images/PickbotTrans.png" alt="PickBot" class="pickbot-image"/>' "$file"
    
    # Remove individual arm divs
    sed -i '' '/<div class="pickbot-arm left"><\/div>/d' "$file"
    sed -i '' '/<div class="pickbot-arm right"><\/div>/d' "$file"
    
    echo "Updated $file"
done

echo "All registration files updated - arms removed!"
