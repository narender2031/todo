import React from 'react'
import { View, Text, StyleSheet, Modal } from 'react-native';

import DefaultInput from '../../constent/DefaultInput'
import DefaultButton from '../../constent/DefaultButton'

const TITLE_MAX_LENGTH = 120;
const DESCRIPTION_MAX_LENGTH = 2000;

class EditTodoForm extends React.Component{
  constructor(props){
    super(props);

    const selectedTodo = props.selectedEditTodo || {}

    this.state = {
      title: selectedTodo.title || '',
      description: selectedTodo.description || '',
      id: selectedTodo.id || null,
      errorMessage: null,
    }
  }

  componentDidUpdate(prevProps) {
    const previousId = prevProps.selectedEditTodo && prevProps.selectedEditTodo.id;
    const nextId = this.props.selectedEditTodo && this.props.selectedEditTodo.id;

    if (previousId !== nextId && this.props.selectedEditTodo) {
      this.setState({
        title: this.props.selectedEditTodo.title || '',
        description: this.props.selectedEditTodo.description || '',
        id: this.props.selectedEditTodo.id,
        errorMessage: null,
      });
    }
  }

  handleTitleChange = (text) => {
    this.setState({ title: text, errorMessage: null })
  }

  handleDescriptionChange = (text) => {
    this.setState({ description: text, errorMessage: null })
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

  handleFormUpdate = async () => {
    if (this.props.isSubmitting) {
      return;
    }

    const validation = this.validate();

    if (validation.message) {
      this.setState({ errorMessage: validation.message });
      return;
    }

    try {
      await this.props.updateTodoState(this.state.id, validation.value);
      this.setState({ errorMessage: null });
    } catch (error) {
      this.setState({
        errorMessage: error && error.message
          ? error.message
          : 'Unable to update todo. Please try again.',
      });
    }
  }

  handleCancel = () => {
    this.props.onModalClose();
  }

  render() {
    return (
      <Modal
        style={styles.editModalContainer}
        visible={this.props.selectedEditTodo != null}
        onRequestClose={this.props.onModalClose}
        >
        <View style={styles.editFormContainer}>
          <View style={styles.titleHeadLine}>
            <Text style={styles.headLine}>Edit Todo</Text>
          </View>
          <View style={styles.inputContainer}>
            <DefaultInput
              placeholder='title'
              onChangeText={this.handleTitleChange}
              value={this.state.title}
              style={[styles.input]}
            />
            <DefaultInput
              placeholder='description'
              value={this.state.description}
              multiline={true}
              numberOfLines={4}
              onChangeText={this.handleDescriptionChange}
              style={[styles.input]}
            />
          </View>
          {this.state.errorMessage ? (
            <Text style={styles.errorText}>{this.state.errorMessage}</Text>
          ) : null}
          <View style={styles.buttonContainer}>
            <DefaultButton
              title={this.props.isSubmitting ? 'Updating...' : 'Update Todo'}
              onPress={this.handleFormUpdate}
              style={styles.buttonStyle}
              disabled={this.props.isSubmitting}
            />
          </View>
          <View style={styles.buttonContainer}>
            <DefaultButton
              title='Cancel'
              onPress={this.handleCancel}
              style={styles.buttonStyle}
              disabled={this.props.isSubmitting}
            />
          </View>
        </View>
      </Modal>
    )
  }
}

const styles = StyleSheet.create({
  editModalContainer : {
    flex:1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginTop: 10,
    width: '100%'
  },
  editFormContainer: {
    flex: 1,
    margin: 10,
  },
  titleHeadLine: {
    width:'100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  headLine: {
    fontSize: 20,
    fontWeight: 'bold',
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    borderBottomWidth: 1,
    letterSpacing: 1,
    marginBottom: 5,
  },
  inputContainer: {
    marginBottom: 8,
  },
  buttonContainer: {
    justifyContent: 'flex-start',
    margin: 8,
  },
  buttonStyle: {
    marginBottom: 5,
    width: "100%",
  },
  errorText: {
    color: '#b00020',
    marginBottom: 5,
  },
})

export default EditTodoForm;
