"""
Model Version Management
Author: Jathin Lalith Dachepalli
"""

import json
import os
from datetime import datetime
from typing import Dict, List


class VersionManager:
    """Manage model versions and metadata"""
    
    def __init__(self, versions_file: str = 'models/model_versions.json'):
        self.versions_file = versions_file
        self.versions = self.load_versions()
    
    def load_versions(self) -> Dict:
        """Load version history"""
        
        if os.path.exists(self.versions_file):
            try:
                # Check if file is empty
                if os.path.getsize(self.versions_file) == 0:
                    print(f"⚠️  {self.versions_file} is empty, initializing...")
                    return {'versions': [], 'current_version': None}
                
                with open(self.versions_file, 'r') as f:
                    content = f.read().strip()
                    if not content:
                        print(f"⚠️  {self.versions_file} is empty, initializing...")
                        return {'versions': [], 'current_version': None}
                    return json.loads(content)
            except json.JSONDecodeError as e:
                print(f"⚠️  Error reading {self.versions_file}: {e}")
                print("   Initializing with empty version history...")
                return {'versions': [], 'current_version': None}
            except Exception as e:
                print(f"⚠️  Unexpected error loading versions: {e}")
                return {'versions': [], 'current_version': None}
        else:
            # File doesn't exist, create directory if needed
            os.makedirs(os.path.dirname(self.versions_file) if os.path.dirname(self.versions_file) else '.', exist_ok=True)
            return {'versions': [], 'current_version': None}
    
    def save_versions(self):
        """Save version history"""
        
        # Ensure directory exists
        os.makedirs(os.path.dirname(self.versions_file) if os.path.dirname(self.versions_file) else '.', exist_ok=True)
        
        with open(self.versions_file, 'w') as f:
            json.dump(self.versions, f, indent=2)
    
    def get_next_version(self) -> str:
        """Generate next version number"""
        
        if not self.versions['versions']:
            return 'v1'
        
        # Extract version numbers
        version_numbers = []
        for v in self.versions['versions']:
            try:
                num = int(v['version'][1:])  # Remove 'v' prefix
                version_numbers.append(num)
            except:
                pass
        
        if version_numbers:
            next_num = max(version_numbers) + 1
        else:
            next_num = 1
        
        return f'v{next_num}'
    
    def register_version(self, version: str, metadata: Dict):
        """Register a new model version"""
        
        version_info = {
            'version': version,
            'timestamp': datetime.now().isoformat(),
            'metadata': metadata
        }
        
        self.versions['versions'].append(version_info)
        self.versions['current_version'] = version
        
        self.save_versions()
        
        print(f"✓ Version {version} registered")
    
    def get_version_info(self, version: str) -> Dict:
        """Get information about a specific version"""
        
        for v in self.versions['versions']:
            if v['version'] == version:
                return v
        
        return None
    
    def list_versions(self):
        """List all model versions"""
        
        print("\n" + "="*80)
        print("MODEL VERSION HISTORY")
        print("="*80)
        
        if not self.versions['versions']:
            print("No versions found")
            return
        
        for v in self.versions['versions']:
            print(f"\nVersion: {v['version']}")
            print(f"  Created: {v['timestamp']}")
            if 'metadata' in v:
                for key, value in v['metadata'].items():
                    print(f"  {key}: {value}")
        
        print(f"\nCurrent Version: {self.versions['current_version']}")
        print("="*80 + "\n")
    
    def rollback_version(self, version: str):
        """Rollback to a previous version"""
        
        version_info = self.get_version_info(version)
        
        if version_info is None:
            print(f"✗ Version {version} not found")
            return False
        
        self.versions['current_version'] = version
        self.save_versions()
        
        print(f"✓ Rolled back to version {version}")
        return True


if __name__ == "__main__":
    # Example usage
    vm = VersionManager()
    vm.list_versions()