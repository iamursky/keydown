# Shared PATH bootstrap sourced by every husky hook.
#
# GUI git clients (Tower, Fork, SourceTree, GitHub Desktop) launch hooks with
# a minimal PATH that excludes tools installed via nvm, corepack, or user
# shell rc files. Re-inject the common locations so `node` and `pnpm` resolve.

# Load nvm's current node if node isn't already on PATH.
if ! command -v node >/dev/null 2>&1; then
  if [ -s "$HOME/.nvm/nvm.sh" ]; then
    export NVM_DIR="$HOME/.nvm"
    # shellcheck disable=SC1091
    . "$HOME/.nvm/nvm.sh" --no-use 2>/dev/null
    nvm use --silent default 2>/dev/null || nvm use --silent node 2>/dev/null || true
  fi
fi

# Common package-manager install locations.
export PATH="$HOME/Library/pnpm:$HOME/.local/share/pnpm:$HOME/.volta/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
