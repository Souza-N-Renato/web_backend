import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [projects, setProjects] = useState([]);
  const [newProject, setNewProject] = useState({ name: '', description: '' });
  const [editingProject, setEditingProject] = useState(null);

  // --- ESTADOS PARA FILTROS E ORDENAÇÃO ---
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('_id'); // Campo padrão
  const [sortOrder, setSortOrder] = useState('asc'); // Ordem padrão

  // --- FUNÇÃO UNIFICADA PARA BUSCAR PROJETOS ---
  const fetchProjects = () => {
    // Constrói os parâmetros da query para enviar ao backend
    const params = {
      search: searchTerm,
      sort_by: sortBy,
      sort_order: sortOrder
    };
    
    // Envia a requisição GET com os filtros e ordenação
    axios.get('http://localhost:5000/projects', { params })
    .then(response => setProjects(response.data))
    .catch(error => console.error('Erro ao buscar projetos:', error));
  };
  
  // O useEffect executa a busca sempre que os parâmetros de filtro/ordenação mudam
  useEffect(() => {
    fetchProjects();
  }, [searchTerm, sortBy, sortOrder]); 

  // Função para lidar com mudanças nos campos de formulário (Adicionar/Editar)
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewProject(prevState => ({ ...prevState, [name]: value }));
  };

  // Função para adicionar um novo projeto
  const handleAddProject = () => {
    axios.post('http://localhost:5000/projects', newProject)
      .then(response => {
        // Após adicionar, refaz a busca para incluir o novo projeto na lista
        fetchProjects(); 
        setNewProject({ name: '', description: '' });
        scrollToSection('projectList');
      })
      .catch(error => console.error('Erro ao adicionar projeto:', error));
  };  

  // Função para deletar um projeto
  const handleDeleteProject = (projectId) => {
    axios.delete(`http://localhost:5000/projects/${projectId}`)
      .then(response => {
        // Após deletar, refaz a busca para remover o projeto da lista
        fetchProjects();
    })
      .catch(error => console.error('Erro ao deletar projeto:', error));
  };
    
    // Função para iniciar a edição de um projeto
    const handleEditProject = (project) => {
      setEditingProject(project._id);
      setNewProject({ name: project.name, description: project.description });
      scrollToSection(`updateProject_${project._id}`); 
    };

    // Função para atualizar um projeto existente
    const handleUpdateProject = () => {
      axios.put(`http://localhost:5000/projects/${editingProject}`, newProject)
        .then(response => {
          // Após atualizar, refaz a busca para garantir que a lista está atualizada
          fetchProjects(); 
          setEditingProject(null);
          setNewProject({ name: '', description: '' });
        })
        .catch(error => console.error('Erro ao atualizar projeto:', error));
    };

    // Função para rolar a tela para uma seção específica
    const scrollToSection = (sectionId) => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    };

    return (
      <div style={{ padding: '20px' }}>
        <header>
          <h1>Bem-vindo à Biblioteca Pública Virtual</h1>
          <p>Este é um exemplo de uma Single Page Application (SPA) usando React.</p>
        </header>
        
        {/* Menu superior */}
        <nav style={{ backgroundColor: '#f5f5f5', padding: '10px', marginBottom: '20px' }}>
          <button onClick={() => scrollToSection('projectList')}>Lista de livros</button>
          <button onClick={() => scrollToSection('addProject')}>Adicionar livro</button>
        </nav>

        <hr />
        
        {/* --- SEÇÃO DE FILTROS E ORDENAÇÃO --- */}
        <section style={{ marginBottom: '20px', padding: '15px', border: '1px solid #ddd' }}>
          <h3>Filtros e Ordenação</h3>
          
          {/* INPUT DE FILTRO POR PALAVRA-CHAVE */}
          <input
            type="text"
            placeholder="Filtrar por nome ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} 
            style={{ marginRight: '10px', padding: '5px' }}
          />

          {/* SELETOR DE ORDENAÇÃO */}
          <label style={{ marginRight: '10px' }}>
            Ordenar por:
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              style={{ marginLeft: '5px', padding: '5px' }}
            >
              <option value="_id">Padrão</option>
              <option value="name">Nome (Título)</option>
              <option value="description">Descrição</option>
            </select>
          </label>

          {/* SELETOR DE ORDEM */}
          <label>
            Ordem:
            <select 
              value={sortOrder} 
              onChange={(e) => setSortOrder(e.target.value)}
              style={{ marginLeft: '5px', padding: '5px' }}
            >
              <option value="asc">Crescente (A-Z)</option>
              <option value="desc">Decrescente (Z-A)</option>
            </select>
          </label>
        </section>
        
        <hr />

        {/* Seção de Lista de Projetos */}
        <section id="projectList">
          <h2>Lista de livros na Biblioteca Virtual</h2>
          {projects.length === 0 ? (
            <p>Nenhuma livro foi adicionada ainda.</p>
          ) : (
            <ul>
              {projects.map((project, index) => (
                <li key={project._id || index} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
                  <strong>{index + 1}. Nome:</strong> {project.name}
                  <br />
                  <strong>Descrição:</strong> {project.description}
                  <br />
                  <button onClick={() => handleDeleteProject(project._id)}>Deletar</button>
                  <button onClick={() => handleEditProject(project)}>Editar</button>
                  
                  {/* Formulário de Edição Condicional */}
                  {editingProject === project._id && (
                    <section id={`updateProject_${project._id}`} style={{ marginTop: '20px', padding: '10px', borderTop: '1px dashed #ccc' }}>
                      <h3>Atualizar Estante virtual</h3>
                      <input
                        type="text"
                        name="name"
                        value={newProject.name}
                        onChange={handleInputChange}
                        placeholder="Nome do Livro"
                      />
                      <br />
                      <input
                        type="text"
                        name="description"
                        value={newProject.description}
                        onChange={handleInputChange}
                        placeholder="Descrição do Livro"
                      />
                      <br />
                      <button onClick={handleUpdateProject}>Salvar Alterações</button>
                    </section>
                  )}
                </li>
              ))} 
            </ul> 
          )} 
        </section>

        <hr />

        {/* Seção para Adicionar Novo Projeto */}
        <section id="addProject" style={{ marginTop: '20px' }}>
          <h2>Adicionar Novo livro a estante virtual da Biblioteca</h2>
          <input
          type="text"
          name="name"
          value={newProject.name}
          onChange={handleInputChange}
          placeholder="Nome do Projeto"
          />
          <br />
          <input
            type="text"
            name="description"
            value={newProject.description}
            onChange={handleInputChange}
            placeholder="Descrição do Projeto"
          />
          <br />
          <button onClick={handleAddProject}>Adicionar livro</button>
        </section>
      </div>
    );
  }

  export default App;