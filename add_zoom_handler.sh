#!/bin/bash

# Script to add zoom-handler.js to all HTML files in the project

echo "Adding zoom-handler.js to all HTML files..."

# Find all HTML files and add the zoom handler JavaScript
find . -name "*.html" -type f | while read -r file; do
    echo "Processing: $file"
    
    # Check if zoom-handler.js is already included
    if ! grep -q "zoom-handler.js" "$file"; then
        # Add the JS script before closing body tag
        if grep -q '</body>' "$file"; then
            sed -i '' 's|</body>|  <script src="js/zoom-handler.js"></script>\
</body>|' "$file"
        else
            # If no body tag, add before closing html tag
            if grep -q '</html>' "$file"; then
                sed -i '' 's|</html>|  <script src="js/zoom-handler.js"></script>\
</html>|' "$file"
            fi
        fi
        echo "  ✓ Added zoom-handler.js to $file"
    else
        echo "  - zoom-handler.js already exists in $file"
    fi
done

echo "Zoom handler JavaScript has been added to all HTML files!"
