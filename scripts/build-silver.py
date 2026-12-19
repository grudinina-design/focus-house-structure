"""Compatibility entry point; the silver palette study has been retired."""
from pathlib import Path
import runpy

runpy.run_path(str(Path(__file__).with_name('build-home-palettes.py')), run_name='__main__')
