import React from 'react';
import { ActivityIndicator, AsyncStorage, StyleSheet, Text, View } from 'react-native';

import TodoForm from '../components/Form/TodoForm';
import TodoList from '../components/TodoList/TodoList';
import {
  STORAGE_KEY,
  addTodo,
  deleteTodo,
  deserializeTodosWithStatus,
  serializeTodos,
  toggleTodo,
} from '../todos';

export default class Home extends React.Component {
  static navigationOptions = {
    header: null,
  };

  state = {
    todos: [],
    todoText: '',
    validationError: null,
    isHydrated: false,
    storageError: null,
  };

  componentDidMount() {
    this.loadTodos();
  }

  loadTodos = async () => {
    try {
      const storedTodos = await AsyncStorage.getItem(STORAGE_KEY);
      const storedState = deserializeTodosWithStatus(storedTodos);

      this.setState({
        todos: storedState.todos,
        isHydrated: true,
        storageError: storedState.error
          ? 'Some saved todo data was invalid and was skipped.'
          : null,
      });
    } catch (error) {
      this.setState({
        todos: [],
        isHydrated: true,
        storageError: 'Saved todos could not be loaded. New changes will still work in this session.',
      });
    }
  };

  persistTodos = async (todos) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, serializeTodos(todos));
      this.setState({ storageError: null });
    } catch (error) {
      this.setState({
        storageError: 'Changes are visible now, but could not be saved for the next launch.',
      });
    }
  };

  commitTodos = (todos) => {
    this.setState({ todos }, () => {
      if (this.state.isHydrated) {
        this.persistTodos(this.state.todos);
      }
    });
  };

  handleTodoTextChange = (todoText) => {
    this.setState({ todoText, validationError: null });
  };

  handleAddTodo = () => {
    try {
      const todos = addTodo(this.state.todos, this.state.todoText);

      this.setState({
        todos,
        todoText: '',
        validationError: null,
      }, () => this.persistTodos(this.state.todos));
    } catch (error) {
      this.setState({ validationError: 'Enter a todo before adding it.' });
    }
  };

  handleToggleTodo = (id) => {
    this.commitTodos(toggleTodo(this.state.todos, id));
  };

  handleDeleteTodo = (id) => {
    this.commitTodos(deleteTodo(this.state.todos, id));
  };

  render() {
    if (!this.state.isHydrated) {
      return (
        <View style={[styles.container, styles.centered]} testID="todo-loading-state">
          <ActivityIndicator />
          <Text style={styles.loadingText}>Loading saved todos…</Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        <View style={styles.titleHeadLine}>
          <Text style={styles.headLine}>Offline Todos</Text>
          <Text style={styles.subtitle}>Add, complete, and delete todos on this device.</Text>
        </View>
        {this.state.storageError ? (
          <Text
            accessibilityLiveRegion="polite"
            style={styles.storageWarning}
            testID="todo-storage-warning"
          >
            {this.state.storageError}
          </Text>
        ) : null}
        <TodoForm
          value={this.state.todoText}
          error={this.state.validationError}
          onChangeText={this.handleTodoTextChange}
          onSubmit={this.handleAddTodo}
        />
        <TodoList
          todos={this.state.todos}
          onToggleTodo={this.handleToggleTodo}
          onDeleteTodo={this.handleDeleteTodo}
        />
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-start',
    width: '100%',
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 24,
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleHeadLine: {
    marginBottom: 16,
  },
  headLine: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    color: '#555',
    marginTop: 4,
  },
  loadingText: {
    marginTop: 12,
  },
  storageWarning: {
    backgroundColor: '#fff4ce',
    borderColor: '#f0c36d',
    borderWidth: 1,
    color: '#5f3b00',
    marginBottom: 12,
    padding: 10,
  },
});
