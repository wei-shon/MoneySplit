"use client";

import React, { useState } from 'react';
import { 
  Users, 
  FileText, 
  Search, 
  PieChart, 
  Wallet, 
  Settings, 
  Plus, 
  Sparkles,
  MessageCircle,
  MoreHorizontal
} from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  // 模擬狀態：是否有支出紀錄
  const [hasExpenses, setHasExpenses] = useState(false);

  // 頂部功能選單按鈕配置
  const menuItems = [
    { icon: <Users size={20} />, label: "7 位成員", href: "/members" },
    { icon: <FileText size={20} />, label: "結算" },
    { icon: <Search size={20} />, label: "搜尋" },
    { icon: <PieChart size={20} />, label: "統計" },
    { icon: <Wallet size={20} />, label: "債務" },
    { icon: <Settings size={20} />, label: "設定" },
    // 更多按鈕...
  ];

  return (
    // 外層容器：限制最大寬度，讓電腦版看起來也像手機 App
    <div className="min-h-screen bg-gray-50 flex justify-center">
      <div className="w-full md:w-full bg-white shadow-xl relative min-h-screen flex flex-col mx-auto">
        
        {/* Header 頂部導覽列 */}
        <header className="bg-emerald-400 text-white p-4 flex justify-between items-center sticky top-0 z-50">
          <div className="w-8"></div> {/* 佔位符，為了讓標題置中 */}
          <h1 className="font-medium text-lg">test (群組名稱)</h1>
          <div className="w-8 h-8 rounded-full bg-emerald-600 overflow-hidden border-2 border-white">
             {/* 這裡放使用者頭像 */}
             <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" />
          </div>
        </header>

        {/* Scrollable Content 可捲動區域 */}
        <main className="flex-1 overflow-y-auto pb-24">
          
          {/* Banner 區域 */}
          <div className="relative w-full h-40 bg-gray-200 overflow-hidden">
             {/* 模擬背景圖 */}
             <img 
               src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80" 
               className="w-full h-full object-cover opacity-90"
               alt="Background"
             />
             {/* 浮動的公告 Bubble */}
             <div className="absolute top-4 left-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-lg text-xs text-gray-700 shadow-sm flex gap-2 items-start">
               <div className="w-6 h-6 rounded-full bg-gray-300 flex-shrink-0" />
               <p>點擊「編輯群組」，可以在公告欄留下訊息給其他成員！</p>
             </div>
          </div>

          {/* 功能按鈕 Grid (兩排圖示) */}
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4 p-4 py-6 bg-white">
            {menuItems.map((item, index) => {
              
              // 抽取出按鈕內部的樣子，這樣下面可以重複使用
              const ButtonContent = (
                <>
                  <div className="p-3 bg-emerald-50 rounded-full text-emerald-600 group-hover:bg-emerald-100 transition-colors">
                    {item.icon}
                  </div>
                  <span className="text-xs font-medium group-hover:text-emerald-600 transition-colors">{item.label}</span>
                </>
              );

              // 如果 item 有 href 屬性，就用 Link；否則用 button (尚未開發的功能)
              if (item.href) {
                return (
                  <Link 
                    key={index} 
                    href={item.href}
                    className="flex flex-col items-center gap-2 text-gray-500 hover:text-emerald-500 transition-colors p-2 rounded-lg group"
                  >
                    {ButtonContent}
                  </Link>
                );
              } else {
                return (
                  <button 
                    key={index} 
                    className="flex flex-col items-center gap-2 text-gray-500 hover:text-emerald-500 transition-colors p-2 rounded-lg group"
                  >
                    {ButtonContent}
                  </button>
                );
              }
            })}
          </div>

          {/* 空狀態 / 支出列表區 */}
          <div className="flex flex-col items-center justify-center mt-12 opacity-60">
            {hasExpenses ? (
              <div className="w-full px-4">
                {/* 這裡未來放支出列表 */}
                <p>支出列表...</p>
              </div>
            ) : (
              // Empty State (如截圖中間的錢袋)
              <div className="text-center">
                <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-500">
                  <span className="text-4xl">💰</span>
                </div>
                <p className="text-gray-400 text-sm">開始新增一筆紀錄</p>
              </div>
            )}
          </div>

        </main>

        {/* Bottom Floating Action Buttons (底部懸浮按鈕) */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-4 pointer-events-none">
           {/* AI 按鈕 (左邊紫色) */}
           <button className="pointer-events-auto w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-105 transition-transform">
             <Sparkles size={20} />
           </button>

           {/* 新增按鈕 (中間綠色大顆) */}
           <button 
             onClick={() => alert("開啟記帳視窗")}
             className="pointer-events-auto w-14 h-14 bg-emerald-400 rounded-full flex items-center justify-center text-white shadow-xl hover:bg-emerald-500 hover:scale-105 transition-all"
           >
             <Plus size={32} />
           </button>
        </div>

      </div>
    </div>
  );
}