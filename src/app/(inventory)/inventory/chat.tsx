"use client";

import React, {  useState } from 'react';
import { Button } from '@/components/ui/button';
import Fuse from 'fuse.js';


import {  Brain,  Loader2,  Mic, ArrowUpRight } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';

interface InventoryItem {
  id: number;
  created_at: string;
  users: {
    name: string;
  };
  products: {
    name: string;
  };
  type: 'In' | 'Out';
  quantity: number;
  remarks: string;
}
const suggestionsList = [
  "low_stock?",
  "sales_trends?",
  "supplier_analysis?",
  "stock_report?",
  "incoming_items?",
  "restock_forecast?",
  "who created you?",
  "who is Tauheed?",
  "who are you?",
  "Tell me the name of the product that was recently added?",
  "Tell me the name of the product with the highest sales?",
  "I have 300 rupees. Which product can I sell?",
  "Which item is out of stock?",
  "Show me today's sales summary?",
  "Give me the top 5 selling products?",
  "Which products need restocking?",
  "What’s the best-selling category?",
  "Tell me about current inventory status?",
  "What products are coming soon?",
  "Which supplier is performing best?",
  "Who added the last product?",
  "What are the recent purchase trends?",
  "Which product is currently trending?",
  "Which product should I consider purchasing for good sales?",
  "Show low inventory items?",
  "How many products are below stock threshold?",
  "Get supplier-wise stock analysis?",
  "How many sales today?",
  "How many orders placed this week?",
  "Get monthly sales breakdown?",
  "Which product is expiring soon?",
  "Show expired stock?",
  "How many products were added today?",
  "Which products were sold this week?",
  "Which product had the most returns?",
  "Top 3 suppliers this month?",
  "Which supplier has late deliveries?",
  "Which products are most profitable?",
  "What are my top 10 customers?",
  "List products by highest profit margin?",
  "What are today's best offers?",
  "Show latest purchases by customers?",
  "Which item was sold the most in last 7 days?",
  "Get detailed sales graph?",
  "What was last week's revenue?",
  "Compare sales vs returns?",
  "Show purchase history of item A?",
  "Who bought the most items?",
  "Which item is selling fast?",
  "Restock items needed by next week?",
  "How many items are on discount?",
  "Is product X available in stock?",
  "Check today's top performing product?",
  "Which items are not selling?",
  "Get sales by category?",
  "Show highest selling product by day?",
  "What’s the slowest selling product?",
  "Which item had price changes recently?",
  "Suggest items to promote?",
  "How many new customers this month?",
  "Which day had highest sales?",
  "Show supplier contact list?",
  "Which item needs urgent restock?",
  "Who updated inventory last?",
  "How many products added this month?",
  "Get top categories by revenue?",
  "Which product is selling in bulk?",
  "Which customer returned most items?",
  "Who made the last purchase?",
  "Compare last month vs this month sales?",
  "Which product got most customer reviews?",
  "What is the most expensive product?",
  "What is the cheapest item in stock?",
  "Check average selling price of item X?",
  "Which item has high demand?",
  "What are weekend sales trends?",
  "What sold most during last holiday?",
  "Generate daily inventory report?",
  "List out-of-stock items with supplier name?",
  "Check expired products with quantity?",
  "Suggest products based on current trends?",
  "Which supplier delivered most items?",
  "Which items were frequently returned?",
  "Top selling items in category Snacks?",
  "What is today’s total income?",
  "Get list of discontinued items?",
  "Which customers are inactive?",
  "What time of day has highest sales?",
  "Compare top 3 products this quarter?",
  "Suggest items under 500 rupees?",
  "Which item generated most revenue?",
  "Which supplier has least complaints?",
  "Get daily profit margin report?",
  "Show me stock summary by brand?",
  "Show me all items under restocking threshold?",
  "Predict next week’s top-selling item?",
  "Get seasonal sales data?",
  "How many items are in pending delivery?",
  "Who handled last sale transaction?",
  "Check fast-selling drinks?",
  "Which category is trending?",
  "Which product should be featured next?",
  "Which product has most positive feedback?",
  "How much profit was earned today?",
  "List items suitable for discount offers?",
  "Muja os product ka name batho gis ki sales sub sa ziada hovi ha?",
  "Muja os product ka name batho gis ki purchase sub sa ziada ha 70 ha?"
];






function AIChatModal({ 
  open, 
  onClose,
  inventory
  
}: {
  open: boolean;
  onClose: () => void;
  inventory: InventoryItem[];
}) {
  const [query, setQuery] = useState('');
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [chatResponse, setChatResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  // const [data,setData]=useState(suggestionsList)
// console.log(data)

  const handleChat = async () => {
    if (!query.trim()) return;

    setChatResponse('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/generate-fields-from-image/analize-inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: query,
          inventoryData: JSON.stringify(inventory) 
        }),
      });

      if (!res.body) throw new Error('No response body');

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let done = false;

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        const chunk = decoder.decode(value);
        setChatResponse((prev) => prev + chunk);
      }
    } catch (err) {
      setChatResponse('⚠️ Error talking to AI. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (<Dialog open={open} onOpenChange={onClose}>
  <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-black border-2 border-purple-900/30 rounded-lg shadow-2xl shadow-purple-900/50">
    {/* === CYBERPUNK HEADER WITH SCAN LINES === */}
    <div className="relative px-6 pt-6 pb-4 border-b border-purple-900/30 bg-gradient-to-b from-black to-gray-950">
      {/* CRT Scanline Effect */}
      <div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none"></div>
      
      <DialogHeader>
        <DialogTitle className="flex items-center gap-3">
          {/* AI Core Symbol (Animated) */}
          <div className="relative p-2 rounded-lg bg-black border-2 border-purple-500/50 shadow-lg">
            <Brain className="h-6 w-6 text-purple-400 animate-pulse" />
            <div className="absolute -inset-1 rounded-lg bg-purple-500/10 blur-sm"></div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
              INVENTORY AI COMMANDER
            </h2>
            <DialogDescription className="text-sm text-gray-400 font-mono">
              SYSTEM_READY // QUERY_AWAITING_INPUT
            </DialogDescription>
          </div>
        </DialogTitle>
      </DialogHeader>
      
      {/* Status Bar (Like a HUD) */}
      <div className="flex gap-4 mt-3 text-xs font-mono text-purple-300/80">
        <span>▲ CONNECTED</span>
        <span onClick={(()=>{
          setQuery("give me all details of products from product table")
        })}>◉ LIVE_DATA</span>
        <span>⏣ SECURE</span>
      </div>
    </div>
    
    {/* === HOLOGRAPHIC CHAT INTERFACE === */}
    <div className="flex-1 overflow-y-auto px-6 py-4 bg-black bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1IiBoZWlnaHQ9IjUiPgo8cmVjdCB3aWR0aD0iNSIgaGVpZ2h0PSI1IiBmaWxsPSIjMDAwMDAwIj48L3JlY3Q+CjxwYXRoIGQ9Ik0wIDVMNSAwWk02IDRMNCA2Wk0tMSAxTDEgLTFaIiBzdHJva2U9IiMxYzFjMWMiIHN0cm9rZS13aWR0aD0iMSI+PC9wYXRoPgo8L3N2Zz4=')]">
      {chatResponse ? (
        <div className="space-y-4">
          {/* User Query (Military Command Style) */}
          <div className="flex justify-end">
            <div className="max-w-[85%] bg-gradient-to-r from-purple-900/70 to-blue-900/50 text-white rounded-lg rounded-br-none px-4 py-3 border-l-4 border-purple-500 shadow-lg shadow-purple-900/30">
              <div className="flex items-center gap-2 text-xs text-purple-300/80 mb-1">
                <span className="font-mono">USER_QUERY</span>
                <span className="text-purple-500">⏵</span>
              </div>
              <p className="whitespace-pre-wrap font-medium">{query}</p>
            </div>
          </div>
          
          {/* AI Response (Typing Effect + HUD) */}
          <div className="flex gap-3">
            <Avatar className="h-9 w-9 flex-shrink-0 border-2 border-purple-500/30 bg-black shadow-lg">
              <AvatarImage src="/ai-avatar-hologram.png" />
              <AvatarFallback className="bg-black text-purple-400 font-bold border-2 border-purple-500/50">
                AI
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="p-4 rounded-lg rounded-tl-none bg-gray-900/70 border border-purple-900/30 shadow-xl relative overflow-hidden">
                {/* Matrix Code Rain Effect (Subtle) */}
                <div className="absolute inset-0 opacity-5 [mask-image:linear-gradient(180deg,white,transparent)]" 
                     style={{backgroundImage: 'url("data:image/svg+xml;charset=utf-8,%3Csvg viewBox=\'0 0 100 100\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M0 10 L10 10 L10 0 L0 0 Z M20 10 L30 10 L30 0 L20 0 Z\' fill=\'%23ffffff\'/%3E%3C/svg%3E")'}}></div>
                
                <p className="whitespace-pre-wrap text-gray-100 font-mono text-sm leading-relaxed relative z-10">
                  {chatResponse.split('').map((char, i) => (
                    <span key={i} className="text-white" style={{animationDelay: `${i * 0.03}s`}}>
                      {char}
                    </span>
                  ))}
                </p>
                
                {/* AI Response Footer (Like a Terminal) */}
                <div className="mt-3 flex items-center justify-between text-xs text-purple-400/60 border-t border-purple-900/30 pt-2">
                  <div className="flex items-center gap-2">
                    <span className="text-green-400">✔ ANALYSIS_COMPLETE</span>
                    <span className="text-purple-500">◉</span>
                    <span>{new Date().toLocaleTimeString()}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button className="hover:text-purple-300">⭳ EXPORT</button>
                    <span className="text-gray-600">|</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(chatResponse);
                        toast.success('Copied to clipboard!');
                      }}
                      className="hover:text-purple-300"
                    >
                      ⎘ COPY
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="h-full flex flex-col items-center justify-center text-center p-8">
          {/* AI Core Activation Animation */}
          <div className="relative mb-8">
            <div className="absolute inset-0 rounded-full bg-purple-900/20 blur-xl animate-pulse"></div>
            <div className="relative w-24 h-24 rounded-full bg-black border-2 border-purple-500/30 flex items-center justify-center shadow-[0_0_20px_5px_rgba(139,92,246,0.3)]">
              <div className="absolute inset-0 rounded-full border border-purple-500/10 animate-[spin_10s_linear_infinite]"></div>
              <Brain className="h-10 w-10 text-purple-400 animate-bounce" />
            </div>
          </div>
          
          <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400 mb-3">
            INVENTORY AI ONLINE
          </h3>
         <p className="text-sm text-gray-400 max-w-md mb-8 font-mono">
  {`READY_FOR_QUERY [ "low_stock", "sales_trends", "supplier_analysis" ]`}
</p>

          
          {/* Voice Command + Quick Actions */}
          <div className="w-full max-w-md space-y-4">
            <button className="w-full py-2 bg-gradient-to-r from-purple-900/50 to-blue-900/30 border border-purple-900/50 rounded-lg text-purple-300 hover:text-white hover:border-purple-500/50 transition-all flex items-center justify-center gap-2 group">
              <Mic className="h-4 w-4 text-purple-400 group-hover:animate-pulse" />
              <span>VOICE COMMAND</span>
              <span className="text-xs text-gray-500 ml-auto">ALT+V</span>
            </button>
            
            <div className="grid grid-cols-3 gap-2">
              {["STOCK_ALERT", "PREDICT", "ANALYZE"].map((item) => (
                <div 
                  key={item} 
                  className="text-xs bg-black border border-gray-800 hover:border-purple-500/30 text-gray-400 hover:text-white rounded-md px-3 py-2 cursor-pointer transition-all duration-150 hover:shadow-purple-900/20"
                  onClick={() => setQuery(item.toLowerCase().replace('_', ' ') + " ")}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>

    {/* === FUTURISTIC COMMAND INPUT === */}
     <div className="px-6 pb-6 pt-0 border-t border-purple-900/30 bg-black/80 backdrop-blur-md">
    <div className="relative flex flex-col gap-2">
      {/* Terminal Prompt Symbol & Input */}
      <div className="relative flex items-center">
        <span className="absolute left-3 text-purple-400/80 font-mono pointer-events-none">⏵</span>
        
        <div className="relative w-full">
          <Input
            placeholder="Enter inventory command..."
            value={query}
  //           onChange={(e) => {
  //             const value = e.target.value;
  //             setQuery(value);
              
            
  //             const filtered = suggestionsList
  // .filter(s => s.toLowerCase().includes(value.toLowerCase()) && s.toLowerCase() !== value.toLowerCase())
  // .sort((a, b) => a.indexOf(value) - b.indexOf(value)); // prioritize early matches

  //             setFilteredSuggestions(filtered.slice(0, 1)); // Show only best match
  //           }}
  onChange={(e) => {
  const value = e.target.value;
  setQuery(value);

  const fuse = new Fuse(suggestionsList, {
    includeScore: true,
    threshold: 0.4, // 0.0 = exact, 1.0 = match anything
  });

  if (value.trim()) {
    const results = fuse.search(value);
    const matched = results.map((r) => r.item).slice(0, 3); // Top 3 suggestions
    setFilteredSuggestions(matched);
  } else {
    setFilteredSuggestions([]);
  }
}}

            onKeyDown={(e) => {
              if (e.key === "Tab"  && filteredSuggestions.length > 0) {
                e.preventDefault();
                setQuery(filteredSuggestions[0]);
                setFilteredSuggestions([]);
              }
               if(e.key==="ArrowRight"){
                e.preventDefault()
                const suggestion = filteredSuggestions[0];
                  const nextSpace = suggestion.indexOf(' ', query.length);
                  const nextSegment = nextSpace === -1 
                    ? suggestion 
                    : suggestion.substring(0, nextSpace + 1);
                  
                  if (suggestion.toLowerCase().startsWith(query.toLowerCase())) {
                    setQuery(nextSegment);
                  }
               }
              if(e.key=="ArrowLeft" && query.length>0){
                 e.preventDefault();
                const lastSpace = query.lastIndexOf(' ');
                const deselectedText = lastSpace === -1 
                  ? '' 
                  : query.substring(0, lastSpace);
                setQuery(deselectedText);
              }
              
              if (e.key === "Enter") {
                handleChat();
                setFilteredSuggestions([]);
              }
              if (e.key === "Escape") {
                setFilteredSuggestions([]);
              }
            }}
            className="flex-1 pl-8 pr-12 py-3 bg-black border-2 border-gray-800 hover:border-purple-900/50 focus:border-purple-500/50 text-white placeholder-gray-600 font-mono text-sm focus-visible:ring-0"
          />
          
          {/* Inline suggestion (GitHub Copilot style) */}
          {filteredSuggestions.length > 0 && query.length > 0 && (
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
              <div className="flex items-center h-full pl-8 pr-12">
                <span className="text-gray-500 font-mono text-sm">
                  {query}
                  <span className="text-gray-500">
                    {filteredSuggestions[0].slice(query.length)}
                  </span>
                </span>
              </div>
            </div>
          )}
        </div>
        
        <Button 
          onClick={() => {
            handleChat();
            setFilteredSuggestions([]);
          }}
          disabled={isLoading}
          className="absolute right-1 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white shadow-lg shadow-purple-900/50 border border-purple-500/30"
          size="sm"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <div className="flex items-center gap-1">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          )}
        </Button>
      </div>

      {/* System Status Footer */}
      <div className="flex justify-between items-center mt-3 text-xs text-gray-600 font-mono">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse"></span>
          <span>SYSTEM_ACTIVE</span>
        </div>
        <div className="flex items-center gap-2">
          <span>v2.4.1</span>
          <span className="text-purple-400/60">AI_INVENTORY_MODULE</span>
        </div>
      </div>
    </div>
  </div>
  </DialogContent>
  
</Dialog>
  );
}
export default AIChatModal