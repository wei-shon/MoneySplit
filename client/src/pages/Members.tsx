import React, { useState } from 'react';
import { Copy, Link as LinkIcon, Trash2, ChevronDown, User, Plus } from 'lucide-react';
import AppShell from '../components/AppShell';
import { useStore } from '../store/StoreContext';
import { avatarUrl } from '../utils/format';

export default function Members() {
  const { group, addMember, removeMember, renameMember } = useStore();
  const [draftNames, setDraftNames] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 1600);
  };

  return (
    <AppShell title="群組成員" showBack>
      <main className="flex-1 p-4 overflow-y-auto pb-24 max-w-3xl mx-auto w-full">
        <div className="bg-brand-50 p-4 rounded-xl mb-6 border border-brand-100">
          <div className="flex justify-between items-start mb-2">
            <h2 className="text-gray-700 font-medium">
              {group.name} 群組人數：{group.members.length} 人
            </h2>
          </div>
          <p className="text-xs text-gray-500 mb-3 leading-relaxed">
            新增成員空位並儲存後，將分享連結傳給其他成員加入：
          </p>
          <div className="flex justify-end">
            <button
              onClick={() => {
                const link = `${window.location.origin}/?invite=${group.id}`;
                navigator.clipboard?.writeText(link).catch(() => {});
                showToast('連結已複製！');
              }}
              className="flex items-center gap-1 text-brand-700 border border-brand-600 rounded px-3 py-1.5 text-xs hover:bg-brand-100 bg-white"
            >
              <Copy size={14} /> 複製群組連結
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {group.members.map((member, idx) => (
            <div key={member.id} className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 bg-gray-100 flex items-center justify-center shrink-0">
                {member.avatarSeed ? (
                  <img src={avatarUrl(member.avatarSeed)} className="w-full h-full" alt="" />
                ) : (
                  <User size={18} className="text-gray-400" />
                )}
              </div>
              <input
                type="text"
                value={draftNames[member.id] ?? member.name}
                onChange={(e) =>
                  setDraftNames((d) => ({ ...d, [member.id]: e.target.value }))
                }
                onBlur={() => {
                  const v = draftNames[member.id];
                  if (v !== undefined && v.trim() && v !== member.name) {
                    renameMember(member.id, v.trim());
                  }
                }}
                className="flex-1 border border-gray-300 rounded px-3 py-2 text-gray-700 focus:outline-none focus:border-brand-500 text-sm"
              />
              <button
                disabled
                className="h-9 border border-gray-300 rounded px-2 flex items-center gap-1 text-gray-500 text-xs bg-gray-50 whitespace-nowrap cursor-not-allowed"
              >
                可編輯 <ChevronDown size={14} />
              </button>
              <div className="w-9 flex justify-center">
                {idx === 0 ? (
                  <LinkIcon size={18} className="text-gray-300" />
                ) : (
                  <button
                    onClick={() => {
                      if (confirm(`確定移除成員「${member.name}」？相關支出也會一併刪除。`)) {
                        removeMember(member.id);
                      }
                    }}
                    className="text-rose-400 hover:text-rose-600 p-1"
                    aria-label="刪除"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <button
            onClick={() => {
              const member = addMember(`成員 ${group.members.length + 1}`);
              showToast(`已新增 ${member.name}`);
            }}
            className="flex-1 bg-brand-400 text-white py-3 rounded-lg font-medium hover:bg-brand-500 transition shadow-sm flex items-center justify-center gap-2"
          >
            <Plus size={18} /> 新增成員
          </button>
        </div>

        {toast && (
          <div className="fixed bottom-20 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-sm px-4 py-2 rounded-full shadow-lg z-50">
            {toast}
          </div>
        )}
      </main>
    </AppShell>
  );
}
