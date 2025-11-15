from flask import Flask, jsonify, request
from pymongo import MongoClient 
from bson.objectid import ObjectId 
from flask_cors import CORS 

# --- CONFIGURAÇÃO INICIAL ---
app = Flask(__name__) 
CORS(app) # Habilita o CORS para permitir requisições do frontend 

# Conexão com o MongoDB (Nome do serviço 'mongo' do docker-compose)
client = MongoClient('mongodb://mongo:27017/') 
db = client.ongdb # Conecta ao banco de dados chamado "ongdb" 

# --- ROTAS DA API ---

# Rota para listar todos os projetos com filtros e ordenação
@app.route('/projects', methods=['GET'])
def get_projects():
    # 1. Obter Parâmetros da Query
    search_term = request.args.get('search', '')  # Filtro por palavra-chave
    sort_by = request.args.get('sort_by', '_id')  # Critério de ordenação (padrão: _id)
    sort_order_str = request.args.get('sort_order', 'asc') # Ordem: 'asc' ou 'desc'

    # Converte a ordem de string para o formato PyMongo (1 para ASC, -1 para DESC)
    sort_order = 1 if sort_order_str == 'asc' else -1

    # 2. Construir o Filtro
    query = {}
    if search_term:
        # Busca insensível a maiúsculas/minúsculas no nome ou descrição
        query = {
            "$or": [
                {"name": {"$regex": search_term, "$options": "i"}},
                {"description": {"$regex": search_term, "$options": "i"}}
            ]
        }

    # 3. Executar a Consulta (Ordenando conforme os parâmetros)
    projects_cursor = db.projects.find(query).sort(sort_by, sort_order)
    projects = list(projects_cursor)
    
    # 4. Processar a Saída (Converter ObjectId para string)
    for project in projects: 
        project['_id'] = str(project['_id'])
    
    return jsonify(projects), 200 # CORREÇÃO: return FORA do loop 'for'

# Rota para adicionar um novo projeto 
@app.route('/projects', methods=['POST']) 
def add_project(): 
    new_project = request.get_json() 
    result = db.projects.insert_one(new_project) 
    
    # Insere o novo projeto no MongoDB 
    return jsonify(str(result.inserted_id)), 201 

# Rota para visualizar detalhes de um projeto específico 
@app.route('/projects/<project_id>', methods=['GET']) 
def get_project_details(project_id): 
    project = db.projects.find_one({"_id": ObjectId(project_id)}) 
    if project: 
        project['_id'] = str(project['_id']) 
        return jsonify(project), 200 
    return jsonify({"error": "Projeto não encontrado"}), 404

# Rota para remover um projeto do MongoDB 
@app.route('/projects/<project_id>', methods=['DELETE']) 
def delete_project(project_id): 
    result = db.projects.delete_one({"_id": ObjectId(project_id)}) 
    if result.deleted_count > 0: 
        return jsonify({"message": "Projeto deletado com sucesso"}), 200 
    return jsonify({"error": "Projeto não encontrado"}), 404

# Rota para atualizar um projeto 
@app.route('/projects/<project_id>', methods=['PUT']) 
def update_project(project_id): 
    updated_data = request.get_json() 
    result = db.projects.update_one(
        {"_id": ObjectId(project_id)}, 
        {"$set": updated_data}
    ) 
    if result.modified_count > 0: 
        return jsonify({"message": "Projeto atualizado com sucesso"}), 200 
    return jsonify({"error": "Projeto não encontrado"}), 404


# --- INICIALIZAÇÃO DO SERVIDOR ---
# CORREÇÃO: Este bloco deve estar no FINAL do arquivo para que todas as rotas sejam registradas.
if __name__ == '__main__': 
    app.run(host='0.0.0.0', port=5000, debug=True)