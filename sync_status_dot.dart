import 'package:flutter/material.dart';
import '../services/sync_service.dart';

/// Minimal status indicator showing sync state only — no server details exposed.
class SyncStatusDot extends StatelessWidget {
  const SyncStatusDot({super.key});

  @override
  Widget build(BuildContext context) {
    return ValueListenableBuilder<SyncStatus>(
      valueListenable: SyncService.instance.status,
      builder: (context, state, _) {
        Color color;
        String label;

        switch (state) {
          case SyncStatus.synced:
            color = Colors.green;
            label = 'Synced';
            break;
          case SyncStatus.syncing:
            color = Colors.orange;
            label = 'Syncing';
            break;
          case SyncStatus.offline:
            color = Colors.grey;
            label = 'Offline';
            break;
        }

        return Tooltip(
          message: label,
          child: Container(
            width: 10,
            height: 10,
            margin: const EdgeInsets.symmetric(horizontal: 12),
            decoration: BoxDecoration(
              color: color,
              shape: BoxShape.circle,
            ),
          ),
        );
      },
    );
  }
}
