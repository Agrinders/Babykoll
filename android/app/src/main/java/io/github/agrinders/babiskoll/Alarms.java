package io.github.agrinders.babiskoll;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Reminders as phone notifications, without a server: the app hands over the coming reminders (the next few days),
 * and Android's alarm clock shows each one at its time, also when the app is closed. After a restart of the phone
 * they are set again from the saved list.
 */
public class Alarms extends BroadcastReceiver {
    static final String CHANNEL = "paminnelser";
    private static final String PREFS = "alarms";

    /** Replaces all reminders with this list: [{id, at (ms), title, body, go}] */
    static void set(Context c, String json) {
        SharedPreferences p = c.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        cancelAll(c, p.getString("list", "[]"));
        p.edit().putString("list", json).apply();
        schedule(c, json);
    }

    private static void schedule(Context c, String json) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        long now = System.currentTimeMillis();
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length() && i < 80; i++) {
                JSONObject o = a.getJSONObject(i);
                long at = o.getLong("at");
                if (at < now - 60000) continue;
                PendingIntent pi = pending(c, o);
                if (exact) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
                else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            }
        } catch (Exception ignored) { }
    }

    private static void cancelAll(Context c, String json) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length(); i++) am.cancel(pending(c, a.getJSONObject(i)));
        } catch (Exception ignored) { }
    }

    private static PendingIntent pending(Context c, JSONObject o) {
        Intent i = new Intent(c, Alarms.class).setAction("io.github.agrinders.babiskoll.REMIND")
                .putExtra("id", o.optString("id"))
                .putExtra("title", o.optString("title"))
                .putExtra("body", o.optString("body"))
                .putExtra("go", o.optString("go", "h"));
        return PendingIntent.getBroadcast(c, o.optString("id").hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public void onReceive(Context c, Intent in) {
        String a = in.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.MY_PACKAGE_REPLACED".equals(a)) {
            schedule(c, c.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("list", "[]"));
            return;
        }
        show(c, in.getStringExtra("id"), in.getStringExtra("title"), in.getStringExtra("body"), in.getStringExtra("go"));
    }

    static void channel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Påminnelser", NotificationManager.IMPORTANCE_DEFAULT);
        ch.setDescription("Mens, p-piller, scheman, måltider och besök");
        nm.createNotificationChannel(ch);
    }

    static void show(Context c, String id, String title, String body, String go) {
        channel(c);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Intent open = new Intent(c, MainActivity.class).putExtra("go", go == null ? "h" : go)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pi = PendingIntent.getActivity(c, (id == null ? "x" : id).hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(c, CHANNEL) : new Notification.Builder(c);
        b.setSmallIcon(R.drawable.ic_stat).setColor(Color.parseColor("#C2185B"))
                .setContentTitle(title).setAutoCancel(true).setContentIntent(pi);
        if (body != null && !body.isEmpty()) b.setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body));
        nm.notify((id == null ? "x" : id).hashCode(), b.build());
    }
}
