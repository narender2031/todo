import React from 'react';
import { StyleSheet, Text, View, Button } from 'react-native';

import todosApi from '../api/todos'
import TodoForm from '../components/Form/TodoForm'
import TodoList from '../components/TodoList/TodoList'
import TodoDetails from '../components/TodoDetails//TodoDetails'
import EditTodoForm from '../components/EditTodoForm/EditTodoForm'

export default class App extends React.Component {
  static navigationOptions = {
    header: null,
  };

  state = {
    todos: [],
    selectedTodo: null,
    selectEditTodo: null,
    isLoading: true,
    isMutating: false,
    errorMessage: null,
  }

  componentDidMount = () => {
    this.loadTodos();
  }

  getErrorMessage = (error) => {
    if (error && error.message) {
      return error.message;
    }

    return 'Something went wrong while contacting the todo API.';
  }

  loadTodos = async () => {
    this.setState({ isLoading: true, errorMessage: null });

    try {
      const todos = await todosApi.listTodos();
      this.setState({ todos, selectedTodo: null });
    } catch (error) {
      this.setState({ errorMessage: this.getErrorMessage(error) });
    } finally {
      this.setState({ isLoading: false });
    }
  }

  handleCreateTodo = async (todoData) => {
    this.setState({ isMutating: true, errorMessage: null });

    try {
      const createdTodo = await todosApi.createTodo(todoData);
      this.setState((prevState) => ({
        todos: [createdTodo].concat(prevState.todos),
      }));
      return createdTodo;
    } catch (error) {
      const message = this.getErrorMessage(error);
      this.setState({ errorMessage: message });
      throw error;
    } finally {
      this.setState({ isMutating: false });
    }
  }

  handelOnPressTodo = (id) => {
    this.setState((prevState) => ({
      selectedTodo: prevState.todos.find((todo) => todo.id === id) || null,
      errorMessage: null,
    }));
  }

  handleCloseRequest = () => {
    this.setState({ selectedTodo: null });
  }

  handleOnDeleteTodo = async (id) => {
    this.setState({ isMutating: true, errorMessage: null });

    try {
      await todosApi.deleteTodo(id);
      this.setState((prevState) => ({
        todos: prevState.todos.filter((todo) => todo.id !== id),
        selectedTodo: null,
      }));
    } catch (error) {
      this.setState({ errorMessage: this.getErrorMessage(error) });
    } finally {
      this.setState({ isMutating: false });
    }
  }

  handleOnEditTodo = (id) => {
    this.setState((prevState) => ({
      selectEditTodo: prevState.todos.find((todo) => todo.id === id) || null,
      selectedTodo: null,
      errorMessage: null,
    }));
  }

  handleEditModalClose = () => {
    this.setState({ selectEditTodo: null });
  }

  handleUpdateTodo = async (id, todoData) => {
    this.setState({ isMutating: true, errorMessage: null });

    try {
      const updatedTodo = await todosApi.updateTodo(id, todoData);
      this.setState((prevState) => ({
        todos: prevState.todos.map((todo) => (
          todo.id === updatedTodo.id ? updatedTodo : todo
        )),
        selectEditTodo: null,
      }));
      return updatedTodo;
    } catch (error) {
      const message = this.getErrorMessage(error);
      this.setState({ errorMessage: message });
      throw error;
    } finally {
      this.setState({ isMutating: false });
    }
  }

  renderError = () => {
    if (!this.state.errorMessage) {
      return null;
    }

    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{this.state.errorMessage}</Text>
        <Button title="Retry" onPress={this.loadTodos} disabled={this.state.isLoading} />
      </View>
    );
  }

  render() {
    return (
      <View style={styles.container}>
        <EditTodoForm
          selectedEditTodo={this.state.selectEditTodo}
          onModalClose={this.handleEditModalClose}
          updateTodoState={this.handleUpdateTodo}
          isSubmitting={this.state.isMutating}
        />
        <TodoDetails
          selectedTodo={this.state.selectedTodo}
          oncloseRequest={this.handleCloseRequest}
          onDeleteTodo={this.handleOnDeleteTodo}
          onEditTodo={this.handleOnEditTodo}
          isMutating={this.state.isMutating}
        />
        <View style={styles.titleHeadLine}>
          <Text style={styles.headLine}>Add Todo</Text>
        </View>
        {this.renderError()}
        <TodoForm
          addTodo={this.handleCreateTodo}
          isSubmitting={this.state.isMutating}
        />
        <TodoList
          todoList={this.state.todos}
          isLoading={this.state.isLoading}
          handelOnPressTodo={this.handelOnPressTodo}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    width: "100%",
    margin: 8,
    padding: 30,
    marginLeft: -5,
  },
  titleHeadLine: {
    marginBottom: 5,
  },
  headLine: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  errorContainer: {
    width: '100%',
    marginBottom: 10,
    padding: 8,
    backgroundColor: '#fdecea',
  },
  errorText: {
    color: '#b00020',
    marginBottom: 5,
  },
});
