#!/bin/bash

# Script to add zoom-fix.css to all HTML files in the project

echo "Adding zoom-fix.css to all HTML files..."

# Find all HTML files and add the zoom fix CSS
find . -name "*.html" -type f | while read -r file; do
    echo "Processing: $file"
    
    # Check if zoom-fix.css is already included
    if ! grep -q "zoom-fix.css" "$file"; then
        # Add the CSS link after the viewport meta tag
        if grep -q 'viewport.*content=' "$file"; then
            sed -i '' '/viewport.*content=/a\
  <link rel="stylesheet" href="css/zoom-fix.css" />' "$file"
        else
            # If no viewport meta tag, add after the title
            if grep -q '<title>' "$file"; then
                sed -i '' '/<title>/a\
  <link rel="stylesheet" href="css/zoom-fix.css" />' "$file"
            else
                # If no title, add after charset
                if grep -q 'charset=' "$file"; then
                    sed -i '' '/charset=/a\
  <link rel="stylesheet" href="css/zoom-fix.css" />' "$file"
                fi
            fi
        fi
        echo "  ✓ Added zoom-fix.css to $file"
    else
        echo "  - zoom-fix.css already exists in $file"
    fi
done

echo "Zoom fix CSS has been added to all HTML files!"
