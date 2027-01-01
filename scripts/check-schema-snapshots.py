#!/usr/bin/env python3
"""Compare the companion's limited schema snapshots with an API checkout."""
import json
import pathlib
import sys
import yaml

if len(sys.argv) != 2:
    raise SystemExit('Provide the API checkout path')
root = pathlib.Path(sys.argv[1])
openapi = yaml.safe_load((root / 'docs/openapi.yaml').read_text())
asyncapi = yaml.safe_load((root / 'docs/asyncapi.yaml').read_text())
operation = openapi['paths']['/baileys/messages/getInteractiveResponse/{instanceName}']['post']
interactive = json.loads(pathlib.Path('test/fixtures/interactive-response-contract.json').read_text())
receipt = json.loads(pathlib.Path('test/fixtures/receipt-contract.json').read_text())
expected_source = 'Neup123/evolution-api@eb825043ef09ad4f3c7c0940ca22ff66a2e7b52e'
checks = {
    'interactive source': interactive['source'] == expected_source,
    'receipt source': receipt['source'] == expected_source,
    'interactive request': interactive['request'] == operation['requestBody']['content']['application/json']['schema'],
    'interactive response': interactive['response'] == operation['responses']['200']['content']['application/json']['schema'],
    'receipt schema names': set(receipt['schemas']) == {'Receipt', 'MessageKey', 'Jid'},
    'receipt schemas': all(asyncapi['components']['schemas'].get(name) == schema for name, schema in receipt['schemas'].items()),
}
failed = [name for name, matches in checks.items() if not matches]
if failed:
    raise SystemExit('Schema snapshot drift: ' + ', '.join(failed))
print('Pinned interactive and receipt schema snapshots match')
