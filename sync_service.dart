import 'dart:async';
import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

enum SyncStatus { synced, syncing, offline }

class SyncService {
  SyncService._internal();
  static final SyncService instance = SyncService._internal();

  // Built-in sync server URL — strictly internal, never displayed in UI
  static const String _baseUrl =
      'https://pos-software-production-2ea4918b.up.railway.app';

  static const Duration _pollInterval = Duration(seconds: 5);

  final ValueNotifier<SyncStatus> status =
      ValueNotifier<SyncStatus>(SyncStatus.offline);

  Timer? _syncTimer;
  bool _isSyncing = false;
  DateTime? _lastSyncTime;

  final List<Map<String, dynamic>> _pendingQueue = [];

  /// Optional callback to merge pulled server data into your local DB
  Future<void> Function(dynamic data)? onDataPulled;

  /// Start near real-time background sync on app launch
  void startAutoSync() {
    _syncTimer?.cancel();
    syncNow();
    _syncTimer = Timer.periodic(_pollInterval, (_) => syncNow());
  }

  void stopAutoSync() {
    _syncTimer?.cancel();
  }

  /// Queue a local record and trigger an immediate background push
  Future<void> queueAndPush(Map<String, dynamic> record) async {
    _pendingQueue.add(record);
    await syncNow();
  }

  /// Silent background sync: push local changes, then pull remote updates
  Future<void> syncNow() async {
    if (_isSyncing) return;
    _isSyncing = true;
    status.value = SyncStatus.syncing;

    try {
      // 1. Push queued offline/local changes
      if (_pendingQueue.isNotEmpty) {
        final batch = List<Map<String, dynamic>>.from(_pendingQueue);
        final pushRes = await http
            .post(
              Uri.parse('$_baseUrl/api/sync/push'),
              headers: {'Content-Type': 'application/json'},
              body: jsonEncode({'records': batch}),
            )
            .timeout(const Duration(seconds: 8));

        if (pushRes.statusCode >= 200 && pushRes.statusCode < 300) {
          _pendingQueue.removeRange(0, batch.length);
        }
      }

      // 2. Pull incremental updates since last sync
      final since = _lastSyncTime?.toIso8601String() ?? '';
      final pullRes = await http
          .get(Uri.parse('$_baseUrl/api/sync/pull?since=$since'))
          .timeout(const Duration(seconds: 8));

      if (pullRes.statusCode == 200) {
        final data = jsonDecode(pullRes.body);
        if (onDataPulled != null) {
          await onDataPulled!(data);
        }
        _lastSyncTime = DateTime.now().toUtc();
        status.value = SyncStatus.synced;
      } else {
        status.value = SyncStatus.offline;
      }
    } catch (_) {
      // Silent fail while offline — retries automatically on next cycle
      status.value = SyncStatus.offline;
    } finally {
      _isSyncing = false;
    }
  }
}
