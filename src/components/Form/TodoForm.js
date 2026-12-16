import React, { Component } from 'react'
import { View, StyleSheet, Text }  from 'react-native'
import DefaultButton from '../../constent/DefaultButton'
import DefaultInput from '../../constent/DefaultInput'

const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 2000;

class TodoForm extends Component {
  state = {
    title: '',
    description: '',
    errorMessage: null,
  }

  handleTitleChange = (text) => {
    this.setState({ title: text, errorMessage: null });
  }

  handleDescriptionChange = (text) => {
    this.setState({ description: text, errorMessage: null });
  }

  validate = () => {
    const title = this.state.title.trim();
    const description = this.state.description.trim();

    if (!title) {
      return { message: 'Title is required.' };
    }

    if (title.length > TITLE_MAX_LENGTH) {
      return { message: `Title must be ${TITLE_MAX_LENGTH} characters or fewer.` };
    }

    if (description.length > DESCRIPTION_MAX_LENGTH) {
      return { message: `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.` };
    }

    return { value: { title, description } };
  }

  handleAddTodo = async () => {
    if (this.props.isSubmitting) {
      return;
    }

    const validation = this.validate();

    if (validation.message) {
      this.setState({ errorMessage: validation.message });
      return;
    }

    try {
      await this.props.addTodo(validation.value);
      this.setState({ title: '', description: '', errorMessage: null });
    } catch (error) {
      this.setState({
        errorMessage: error && error.message
          ? error.message
          : 'Unable to save todo. Please try again.',
      });
    }
  }

  render() {
    return (
      <View style={styles.todoFormStyle}>
        <View style={styles.inputContainer}>
          <DefaultInput
            placeholder="Enter the title"
            value={this.state.title}
            style={styles.input}
            onChangeText={this.handleTitleChange}
          />
          <DefaultInput
            multiline={true}
            numberOfLines={4}
            value={this.state.description}
            placeholder="Add description "
            style={[styles.input]}
            onChangeText={this.handleDescriptionChange}
          />
        </View>
        {this.state.errorMessage ? (
          <Text style={styles.errorText}>{this.state.errorMessage}</Text>
        ) : null}
        <View style={styles.buttonContainer}>
          <DefaultButton
            title={this.props.isSubmitting ? 'Saving...' : 'Add Todo'}
            style={styles.buttonStyle}
            onPress={this.handleAddTodo}
            disabled={this.props.isSubmitting}
          />
        </View>
      </View>
    )
  }
}

const styles = StyleSheet.create({
  todoFormStyle: {
    width: "100%"
  },
  inputContainer: {
    width: "100%",
    marginBottom: 8,
  },
  input: {
    width: '100%',
    borderBottomWidth: 1,
    letterSpacing: 1,
    marginBottom: 5,
  },
  buttonContainer: {
    width: "100%",
    margin: 8,
    marginLeft: -1,
  },
  buttonStyle: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  errorText: {
    color: '#b00020',
    marginBottom: 5,
  },
});

export default TodoForm;
