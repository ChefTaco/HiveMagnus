#!/usr/bin/env bash
# Hive:Magnus bootstrap: fetch the Hive launcher and open guided setup.
#
#   curl -fsSL https://hivemagnus.com/install.sh | bash
#   curl -fsSL https://hivemagnus.com/install.sh | bash -s -- --release X.Y.Z
#
# This script only does what the documented manual install does:
#
#   git clone https://github.com/ChefTaco/hive.git && cd hive && ./hive.sh --release latest
#
# It keeps the launcher in one place (HIVE_LAUNCHER_DIR, by default
# ~/.local/share/hive/launcher), so running it again continues or repeats setup. The launcher
# resolves the release, verifies its signed manifest and controller digest, and opens guided
# setup, which shows its plan and changes nothing until you confirm. Any arguments are passed to
# hive.sh in place of "--release latest".
#
# The one thing this script may install is git, with apt, and only after asking.
# Source: https://github.com/ChefTaco/HiveMagnus/blob/main/public/install.sh
set -Eeuo pipefail
umask 077

# Everything runs from main, called on the last line, so a download that stops early runs nothing.
main() {
  local repository=https://github.com/ChefTaco/hive.git
  local guide=https://hivemagnus.com/guides/hive.md
  local directory terminal=false origin status answer architecture
  local -a sudo=()

  say() { printf 'Hive: %s\n' "$*" >&2; }
  die() { say "$*"; exit 1; }

  [[ "$(uname -s)" == Linux ]] || die "the suite installs on Linux (Ubuntu 22.04 or 24.04, Debian 12 or 13). See $guide"
  architecture=$(uname -m)
  case "$architecture" in
    x86_64|amd64|aarch64|arm64) ;;
    *) die "unsupported architecture $architecture: releases are published for amd64 and arm64 only";;
  esac
  [[ -n "${HOME:-}" || -n "${HIVE_LAUNCHER_DIR:-}" || -n "${XDG_DATA_HOME:-}" ]] || die 'set HOME or HIVE_LAUNCHER_DIR'
  directory=${HIVE_LAUNCHER_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/hive/launcher}

  # Piped from curl, standard input is the script, so questions are asked on the terminal itself.
  if [[ -t 0 ]]; then terminal=true
  elif { : < /dev/tty; } 2>/dev/null; then terminal=true; exec < /dev/tty
  fi
  (($#)) || set -- --release latest
  if [[ $terminal == false && "$*" == '--release latest' ]]; then
    die "guided setup asks questions and needs a terminal. Run this from an interactive shell, or see $guide for an unattended install"
  fi

  if ! command -v git >/dev/null 2>&1; then
    command -v apt-get >/dev/null 2>&1 || die 'git is required to fetch the launcher. Install git, then run this again'
    [[ $terminal == true ]] || die 'git is required to fetch the launcher. Install it with: sudo apt-get install -y git'
    if [[ "$(id -u)" != 0 ]]; then
      command -v sudo >/dev/null 2>&1 || die 'git is required to fetch the launcher. As root, run: apt-get install -y git'
      sudo=(sudo)
    fi
    printf 'Hive: git is needed to fetch the launcher. Install it now with "%sapt-get install -y git"? [Y/n] ' "${sudo[*]:+sudo }" >&2
    read -r answer || answer=n
    case "$answer" in
      ''|[Yy]|[Yy][Ee][Ss]) ;;
      *) die 'git was not installed. Install it, then run this again';;
    esac
    "${sudo[@]}" apt-get update >&2 || die 'apt-get update failed'
    "${sudo[@]}" apt-get install -y --no-install-recommends git ca-certificates >&2 || die 'could not install git'
  fi

  if [[ -e "$directory" || -L "$directory" ]]; then
    [[ -d "$directory" && ! -L "$directory" && -d "$directory/.git" && -f "$directory/hive.sh" ]] ||
      die "$directory exists and is not a Hive launcher checkout. Move it away, or set HIVE_LAUNCHER_DIR to another path"
    origin=$(git -C "$directory" remote get-url origin 2>/dev/null) || origin=''
    [[ "$origin" == "$repository" ]] || die "$directory was not cloned from $repository. Move it away, or set HIVE_LAUNCHER_DIR"
    status=$(git -C "$directory" status --porcelain 2>/dev/null) || die "cannot read the state of $directory"
    [[ -z "$status" ]] || die "$directory has local changes. Restore it, or set HIVE_LAUNCHER_DIR to another path"
    say "updating the launcher in $directory"
    git -c core.hooksPath=/dev/null -C "$directory" pull --quiet --ff-only >&2 ||
      say 'could not update the launcher; continuing with the copy already here'
  else
    say "fetching the launcher into $directory"
    mkdir -p -- "$(dirname -- "$directory")" || die "could not create $(dirname -- "$directory")"
    git -c core.hooksPath=/dev/null clone --quiet --depth 1 "$repository" "$directory" >&2 ||
      die "could not clone $repository"
  fi
  [[ -f "$directory/hive.sh" && ! -L "$directory/hive.sh" ]] || die "the launcher in $directory has no hive.sh"

  say "starting $directory/hive.sh $*"
  # The working directory stays yours: hive.sh resolves relative paths, such as --config, from it.
  exec bash "$directory/hive.sh" "$@"
}

main "$@"; exit
