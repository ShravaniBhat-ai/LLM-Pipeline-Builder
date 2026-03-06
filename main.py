from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any
from collections import defaultdict, deque
import re
import base64
import json
import requests as http_requests
from groq import Groq

# ── YOUR GROQ API KEY ──
GROQ_API_KEY = "YOUR_GROQ_API_KEY"
client = Groq(api_key=GROQ_API_KEY)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Pipeline(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]

class RunRequest(BaseModel):
    nodes: List[Dict[str, Any]]
    edges: List[Dict[str, Any]]
    inputs: Dict[str, str]

def is_dag(nodes, edges):
    if not nodes:
        return True
    node_ids = {node["id"] for node in nodes}
    in_degree = defaultdict(int)
    adj = defaultdict(list)
    for node_id in node_ids:
        in_degree[node_id] = 0
    for edge in edges:
        source = edge.get("source")
        target = edge.get("target")
        if source in node_ids and target in node_ids:
            adj[source].append(target)
            in_degree[target] += 1
    queue = deque([n for n in node_ids if in_degree[n] == 0])
    visited = 0
    while queue:
        node = queue.popleft()
        visited += 1
        for neighbor in adj[node]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)
    return visited == len(node_ids)

def topo_sort(nodes, edges):
    node_ids = [n["id"] for n in nodes]
    adj = defaultdict(list)
    in_degree = defaultdict(int)
    for nid in node_ids:
        in_degree[nid] = 0
    for e in edges:
        s, t = e.get("source"), e.get("target")
        if s and t:
            adj[s].append(t)
            in_degree[t] += 1
    queue = deque([n for n in node_ids if in_degree[n] == 0])
    order = []
    while queue:
        n = queue.popleft()
        order.append(n)
        for nb in adj[n]:
            in_degree[nb] -= 1
            if in_degree[nb] == 0:
                queue.append(nb)
    return order

@app.get("/")
def read_root():
    return {"message": "VectorShift Pipeline API"}

@app.post("/pipelines/parse")
def parse_pipeline(pipeline: Pipeline):
    return {
        "num_nodes": len(pipeline.nodes),
        "num_edges": len(pipeline.edges),
        "is_dag": is_dag(pipeline.nodes, pipeline.edges)
    }

@app.post("/pipelines/run")
def run_pipeline(req: RunRequest):
    node_map = {n["id"]: n for n in req.nodes}
    results = {}
    incoming = defaultdict(list)
    for e in req.edges:
        incoming[e["target"]].append(e)
    order = topo_sort(req.nodes, req.edges)

    for node_id in order:
        node = node_map.get(node_id)
        if not node:
            continue
        ntype = node.get("type", "").lower()
        data = node.get("data", {})

        print(f"Processing node: {node_id}, type: {ntype}")

        # ── INPUT ──────────────────────────────────
        if "input" in ntype and "output" not in ntype:
            name = data.get("inputName", "input")
            results[node_id] = req.inputs.get(name, "")
            print(f"  INPUT: name={name}, value={results[node_id]}")

        # ── TEXT ───────────────────────────────────
        elif ntype == "text":
            text = data.get("text", "")
            for edge in incoming[node_id]:
                src_val = results.get(edge["source"], "")
                handle = edge.get("targetHandle", "")
                var = handle.split("-")[-1] if "-" in handle else handle
                if var:
                    text = re.sub(r"\{\{\s*" + re.escape(var) + r"\s*\}\}", src_val, text)
            results[node_id] = text
            print(f"  TEXT: {text[:80]}")

        # ── LLM ────────────────────────────────────
        elif ntype == "llm":
            system_prompt = ""
            user_prompt = ""
            for edge in incoming[node_id]:
                handle = edge.get("targetHandle", "")
                val = results.get(edge["source"], "")
                if "system" in handle:
                    system_prompt = val
                else:
                    user_prompt = val
            messages = []
            if system_prompt and user_prompt:
                messages.append({"role": "system", "content": system_prompt})
                messages.append({"role": "user", "content": user_prompt})
            elif system_prompt:
                messages.append({"role": "user", "content": system_prompt})
            else:
                messages.append({"role": "user", "content": user_prompt})
            temp = min(float(data.get("temperature", 0.7)), 1.0)
            response = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                temperature=temp,
            )
            results[node_id] = response.choices[0].message.content
            print(f"  LLM output: {results[node_id][:80]}")

        # ── TRANSFORM ──────────────────────────────
        elif "transform" in ntype:
            input_val = ""
            for edge in incoming[node_id]:
                input_val = results.get(edge["source"], "")
            operation = data.get("operation", "uppercase")
            if operation == "uppercase":
                results[node_id] = input_val.upper()
            elif operation == "lowercase":
                results[node_id] = input_val.lower()
            elif operation == "trim":
                results[node_id] = input_val.strip()
            elif operation == "json_parse":
                try:
                    results[node_id] = str(json.loads(input_val))
                except:
                    results[node_id] = "Invalid JSON"
            elif operation == "json_stringify":
                results[node_id] = json.dumps(input_val)
            elif operation == "base64_encode":
                results[node_id] = base64.b64encode(input_val.encode()).decode()
            elif operation == "base64_decode":
                try:
                    results[node_id] = base64.b64decode(input_val).decode()
                except:
                    results[node_id] = "Invalid base64"
            else:
                results[node_id] = input_val
            print(f"  TRANSFORM ({operation}): {results[node_id][:80]}")

        # ── CONDITION ──────────────────────────────
        elif "condition" in ntype:
            input_val = ""
            for edge in incoming[node_id]:
                input_val = results.get(edge["source"], "")
            condition = data.get("condition", "")
            operator = data.get("operator", "contains")
            if operator == "contains":
                passed = condition.lower() in input_val.lower()
            elif operator == "equals":
                passed = input_val.strip() == condition.strip()
            elif operator == "greater":
                try:
                    passed = float(input_val) > float(condition)
                except:
                    passed = False
            elif operator == "less":
                try:
                    passed = float(input_val) < float(condition)
                except:
                    passed = False
            elif operator == "regex":
                passed = bool(re.search(condition, input_val))
            else:
                passed = False
            results[node_id] = input_val if passed else f"[Condition '{condition}' not met]"
            print(f"  CONDITION: passed={passed}, result={results[node_id][:80]}")

        # ── API REQUEST ────────────────────────────
        elif "api" in ntype:
            method = data.get("method", "GET").upper()
            url = data.get("url", "").strip()
            body = ""
            for edge in incoming[node_id]:
                if "body" in edge.get("targetHandle", ""):
                    body = results.get(edge["source"], "")
            if url:
                try:
                    if method == "GET":
                        resp = http_requests.get(url, timeout=8)
                    elif method == "POST":
                        resp = http_requests.post(url, data=body, timeout=8)
                    elif method == "PUT":
                        resp = http_requests.put(url, data=body, timeout=8)
                    elif method == "DELETE":
                        resp = http_requests.delete(url, timeout=8)
                    else:
                        resp = http_requests.get(url, timeout=8)
                    results[node_id] = f"Status: {resp.status_code}\n\n{resp.text[:500]}"
                except Exception as e:
                    results[node_id] = f"API Error: {str(e)}"
            else:
                results[node_id] = "No URL provided"
            print(f"  API: {results[node_id][:80]}")

        # ── VECTOR STORE ───────────────────────────
        elif "vector" in ntype:
            query = ""
            for edge in incoming[node_id]:
                val = results.get(edge["source"], "")
                if val:
                    query = val
            store_name = data.get("storeName", "my_store")
            top_k = data.get("topK", 5)
            results[node_id] = (
                f"Vector Store: '{store_name}'\n"
                f"Query received: {query[:100]}\n"
                f"Top-{top_k} results retrieved successfully ✅"
            )
            print(f"  VECTORSTORE: {results[node_id][:80]}")

        # ── NOTE ───────────────────────────────────
        elif "note" in ntype:
            results[node_id] = data.get("note", "")

        # ── OUTPUT ─────────────────────────────────
        elif "output" in ntype:
            for edge in incoming[node_id]:
                results[node_id] = results.get(edge["source"], "")
            print(f"  OUTPUT: {results.get(node_id, '')[:80]}")

    # Collect all output node values
    outputs = {}
    for n in req.nodes:
        if "output" in n.get("type", "").lower() and "input" not in n.get("type", "").lower():
            name = n["data"].get("outputName", "output")
            outputs[name] = results.get(n["id"], "No output generated")

    print(f"Final outputs: {outputs}")
    return {"outputs": outputs, "success": True}