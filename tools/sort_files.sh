#!/bin/bash

# Script to sort all files in a folder by alphabetic order
# Usage: ./sort_files.sh [folder_path]

if [ $# -eq 0 ]; then
    folder="."
else
    folder="$1"
fi

if [ ! -d "$folder" ]; then
    echo "Error: '$folder' is not a valid directory"
    exit 1
fi

echo "Sorting files in: $folder"
echo "------------------------"

# List all files (excluding directories) sorted alphabetically
find "$folder" -maxdepth 1 -type f | sort | while read -r file; do
    echo "$file"
done

echo "------------------------"
echo "Total files: $(find "$folder" -maxdepth 1 -type f | wc -l)"