#!/usr/bin/env python3
"""Check selected event evidence against the pinned API's AsyncAPI contract."""
import pathlib
import sys
import yaml
if len(sys.argv) != 2:
    raise SystemExit('Provide the API checkout path')
api = yaml.safe_load((pathlib.Path(sys.argv[1]) / 'docs/asyncapi.yaml').read_text())
schemas = api['components']['schemas']
messages = api['components']['messages']
for name, event in [('MESSAGES_UPSERT', 'messages.upsert'), ('MESSAGES_UPDATE', 'messages.update'), ('MESSAGE_RECEIPT_UPDATE', 'message-receipt.update')]:
    examples = messages[name]['examples']
    if not any(item.get('payload', {}).get('event') == event for item in examples):
        raise SystemExit(f'Missing expected event example: {event}')
if 'interactiveResponseEvidence' not in schemas['MessageUpsert']['properties']:
    raise SystemExit('Missing bounded interactive evidence')
if 'editTimestampMs' not in schemas['MessageUpdate']['properties']:
    raise SystemExit('Missing edit timestamp evidence')
if schemas['Receipt']['properties']['receipt']['properties']['playedTimestamp'].get('type') != 'integer':
    raise SystemExit('Missing played receipt timestamp')
print('Pinned webhook evidence schema checks passed')
