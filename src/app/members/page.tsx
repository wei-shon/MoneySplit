"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  Copy, 
  Link as LinkIcon, 
  Trash2, 
  ChevronDown,
  User
} from 'lucide-react';

export default function MembersPage() {
  // 模擬成員資料 (對應截圖中的兩列)
  const [members, setMembers] = useState([
    { id: 1, name: "詹偉翔", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix", role: "可編輯", isLinked: true },
    { id: 2, name: "test2", avatar: null, role: "可編輯", isLinked: false },
  ]);

  return (
    // 外層容器 (與首頁保持一致的 RWD 設定)
    <div className="min-h-screen bg-gray-50 flex justify-center">
      <div className="w-full md:max-w-5xl bg-white shadow-xl relative min-h-screen flex flex-col mx-auto transition-all duration-300">
        
        {/* Header 頂部導覽列 */}
        <header className="bg-emerald-400 text-white p-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
          {/* 左側：返回按鈕 */}
          <Link href="/" className="flex items-center gap-1 hover:bg-emerald-500/20 px-2 py-1 rounded transition-colors">
            <ArrowLeft size={20} />
            <span className="text-sm font-medium">首頁</span>
          </Link>
          
          {/* 中間：標題 */}
          <h1 className="font-medium text-lg absolute left-1/2 -translate-x-1/2">群組成員</h1>
          
          {/* 右側：使用者頭像 */}
          <div className="w-8 h-8 rounded-full bg-emerald-600 overflow-hidden border-2 border-white">
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
          </div>
        </header>

        {/* 主要內容區 */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto pb-24">
          
          {/* 綠色資訊區塊 */}
          <div className="bg-emerald-50 p-4 rounded-lg mb-6 border border-emerald-100">
            <div className="flex justify-between items-start mb-2">
              <h2 className="text-gray-700 font-medium">test 群組人數 : {members.length} 人</h2>
            </div>
            <p className="text-xs text-gray-500 mb-4">
              新增成員空位並儲存後，分享連結給其他成員加入 :
            </p>
            
            {/* 複製連結按鈕 */}
            <div className="flex justify-end">
              <button 
                onClick={() => alert("連結已複製！")}
                className="flex items-center gap-1 text-emerald-600 border border-emerald-600 rounded px-3 py-1.5 text-xs hover:bg-emerald-100 transition-colors bg-white"
              >
                <Copy size={14} />
                複製群組連結
              </button>
            </div>
          </div>

          {/* 成員列表 Form */}
          <div className="space-y-4">
            {members.map((member) => (
              <div key={member.id} className="flex items-center gap-2 md:gap-4">
                
                {/* 頭像區域 */}
                <div className="flex-shrink-0">
                  {member.avatar ? (
                    <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200">
                      <img src={member.avatar} alt={member.name} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    // 如果沒有頭像，顯示一個空位圓圈或預設圖示
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 border border-gray-200">
                      <User size={20} />
                    </div>
                  )}
                </div>

                {/* 輸入框 + 下拉選單 Group */}
                <div className="flex-1 flex gap-2">
                  {/* 名字輸入框 */}
                  <input 
                    type="text" 
                    defaultValue={member.name}
                    className="flex-1 border border-gray-300 rounded px-3 py-2 text-gray-700 focus:outline-none focus:border-emerald-500 text-sm"
                  />
                  
                  {/* 權限下拉選單 (模擬) */}
                  <div className="relative">
                    <button className="h-full border border-gray-300 rounded px-2 flex items-center gap-1 text-gray-500 text-xs bg-gray-50 hover:bg-gray-100 whitespace-nowrap">
                      {member.role}
                      <ChevronDown size={14} />
                    </button>
                  </div>
                </div>

                {/* 右側操作圖示 (連結狀態或刪除) */}
                <div className="w-8 flex justify-center">
                  {member.isLinked ? (
                    <LinkIcon size={18} className="text-gray-300" />
                  ) : (
                    <button className="text-red-400 hover:text-red-600 transition-colors p-1">
                      <Trash2 size={18} />
                    </button>
                  )}
                </div>

              </div>
            ))}
          </div>

          {/* 底部按鈕區 (新增與儲存) */}
          <div className="mt-8 flex gap-3">
             <button className="flex-1 bg-emerald-400 text-white py-3 rounded-lg font-medium hover:bg-emerald-500 transition-colors shadow-sm">
               新增成員
             </button>
             <button className="flex-1 bg-gray-200 text-gray-600 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors">
               儲存
             </button>
          </div>

        </main>
      </div>
    </div>
  );
}