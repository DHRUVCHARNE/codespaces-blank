#!/bin/bash
echo "======================================================="
echo "        Git Contributor Statistics"
echo "======================================================="
read -p "Enter repository path (leave blank for current directory): " repo
if [ -n "$repo"]; then 
    cd "$repo" || {
        echo "Repository Not Found" 
        exit 1
        }
fi
echo
echo "Available Authors:"
git log --format="%an" | sort | uniq -c
echo 
read -p "Enter author name exactly as shown above: " author
echo
echo "--------------------------------------------"
echo "Statistics for: $author"
echo "--------------------------------------------"
commits=$(git rev-list --count --author="$author" HEAD)
stats=$(git log --author="$author" --pretty=tformat: --numstat | \
awk '
{
    if ($1 ~ /^[0-9]+$/) added+=$1;
    if ($2 ~ /^[0-9]+$/) deleted+=$2;
}
END {
    print added+0,deleted+0,(added-deleted)+0
}')
added=$(echo "$stats" | awk '{print $1}')
deleted=$(echo "$stats" | awk '{print $2}')
net=$(echo "$stats" | awk '{print $3}')

echo "Commits : $commits"
echo "Added   : $added"
echo "Deleted : $deleted"
echo "Net LOC : $net"
echo 
echo "Top 10 files contributed to:"
git log --author="$author" --name-only --pretty=format: --name-only | grep -v '^$' | sort | uniq -c | sort -rn | head -10
