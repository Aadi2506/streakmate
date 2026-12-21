import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { AdminTab } from "@/components/AdminTab";
import { StorageService } from "@/lib/storage";
import { apiClient } from "@/lib/apiClient";
import { ArrowLeft, ShieldCheck } from "lucide-react";
export default function AdminPage() {
    const [messages, setMessages] = useState([]);
    const [user, setUser] = useState(null);
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const loadData = useCallback(async () => {
        try {
            const [meRes, metricsRes] = await Promise.allSettled([
                apiClient.get("/api/auth/me"),
                apiClient.get("/api/admin/metrics"),
            ]);
            if (meRes.status === "fulfilled") {
                setUser(meRes.value);
            }
            if (metricsRes.status === "fulfilled" && metricsRes.value?.metrics) {
                setMetrics(metricsRes.value.metrics);
            }
        }
        finally {
            setMessages(StorageService.getMessages());
            setLoading(false);
            setRefreshing(false);
        }
    }, []);
    useEffect(() => {
        loadData();
    }, [loadData]);
    const handleRefresh = async () => {
        setRefreshing(true);
        await loadData();
    };
    const handleDismissReport = (msgId) => {
        const current = StorageService.getMessages();
        const target = current.find((x) => x.id === msgId);
        if (target) {
            target.reported = false;
            StorageService.saveMessages(current);
            setMessages([...current]);
        }
    };
    const handleDeleteMessage = (msgId) => {
        const current = StorageService.getMessages().filter((x) => x.id !== msgId);
        StorageService.saveMessages(current);
        setMessages([...current]);
    };
    if (loading) {
        return (<div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-slate-400">
        <div className="w-8 h-8 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin mb-3"/>
        <span className="text-xs">Loading live administrator metrics...</span>
      </div>);
    }
    return (<div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-8 space-y-6">
      {/* Top Header */}
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        <Link to="/dashboard" className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition">
          <ArrowLeft className="w-4 h-4"/>
          <span>Back to Student Dashboard</span>
        </Link>

        <div className="flex items-center space-x-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400"/>
          <span>Role: {user?.role || "ADMIN"}</span>
        </div>
      </div>

      <AdminTab messages={messages} metrics={metrics} onDismissReport={handleDismissReport} onDeleteMessage={handleDeleteMessage} onRefreshMetrics={handleRefresh} refreshingMetrics={refreshing}/>
    </div>);
}
